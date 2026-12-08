// `Modal` renders Slack's modal chrome around blocks, and `hooks.onAction` reports what the user
// picks (Slack block_actions field names, including the parent block_id) so a host can rebuild
// the blocks. A host that sets onAction owns navigation: url buttons must never call
// window.open. Also locks in block_id-keyed element state, initial_* resets and the input block
// fixes (optional marker, plain-text label, multiline, enter hint). Interaction tests mount into
// happy-dom. Run against the built dist/ (CI builds first).

import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import ReactDOMServer from "react-dom/server";
import { Window } from "happy-dom";
import { Message, Modal } from "../dist/index.mjs";

const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Imported after the DOM globals exist: react-dom decides at load time whether the browser
// supports `input` events, and without a DOM it never fires onChange for typing.
const { createRoot } = await import("react-dom/client");

const text = (t) => ({ type: "plain_text", text: t });
const opt = (value) => ({ text: text(`Option ${value}`), value });
const input = (block_id, element, extra = {}) => ({
  type: "input",
  block_id,
  label: text(`Label ${block_id}`),
  element,
  ...extra,
});

const messageProps = (blocks, props = {}) => ({
  logo: "logo.png",
  name: "Tester",
  theme: "light",
  blocks,
  ...props,
});

const render = (blocks) =>
  ReactDOMServer.renderToStaticMarkup(React.createElement(Message, messageProps(blocks)));

// Mounts a component and returns its container plus a rerender helper.
const mount = async (Component, props) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => root.render(React.createElement(Component, props)));
  const rerender = (next) => act(async () => root.render(React.createElement(Component, next)));
  return { container, rerender };
};

const click = (element) => act(async () => element.click());
const buttonByText = (container, label) =>
  [...container.querySelectorAll("button")].find((b) => b.textContent === label);

// React tracks an input's value, so set it through the native setter before firing `input`.
const type = (element, value) =>
  act(async () => {
    const proto = Object.getPrototypeOf(element);
    Object.getOwnPropertyDescriptor(proto, "value").set.call(element, value);
    element.dispatchEvent(new window.Event("input", { bubbles: true }));
  });

const stubWindowOpen = () => {
  const calls = [];
  window.open = (...args) => calls.push(args);
  return calls;
};

// ---- Modal ------------------------------------------------------------------------------

const view = {
  title: text("Weekly pulse"),
  submit: text("Send"),
  close: text("Not now"),
  blocks: [{ type: "section", text: { type: "mrkdwn", text: "How was your week?" } }],
};

test("Modal renders the title, blocks, close and submit buttons and calls the handlers", async () => {
  const calls = [];
  const { container } = await mount(Modal, {
    view,
    logo: "icon.png",
    theme: "light",
    onClose: () => calls.push("close"),
    onSubmit: () => calls.push("submit"),
  });

  const dialog = container.querySelector('#slack_blocks_to_jsx [role="dialog"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("aria-label"), "Weekly pulse");
  assert.equal(container.querySelector("h2").textContent, "Weekly pulse");
  assert.match(container.textContent, /How was your week\?/);
  assert.equal(container.querySelector("img").getAttribute("src"), "icon.png");

  await click(container.querySelector('button[aria-label="Close"]'));
  await click(buttonByText(container, "Not now"));
  await click(buttonByText(container, "Send"));
  assert.deepEqual(calls, ["close", "close", "submit"]);
});

test("Modal without view.submit shows only a Cancel button", async () => {
  const { container } = await mount(Modal, {
    view: { title: text("Info"), blocks: [] },
    theme: "dark",
  });

  const footer = container.querySelector(".slack_blocks_to_jsx__modal_footer");
  assert.deepEqual(
    [...footer.querySelectorAll("button")].map((b) => b.textContent),
    ["Cancel"],
  );
  assert.equal(container.querySelector("#slack_blocks_to_jsx").getAttribute("data-theme"), "dark");
});

// ---- hooks.onAction payloads ------------------------------------------------------------

test("every interactive element reports a block_actions-shaped payload with its block_id", async () => {
  const actions = [];
  const blocks = [
    {
      type: "actions",
      block_id: "b_actions",
      elements: [{ type: "button", action_id: "start", value: "go", text: text("Start") }],
    },
    {
      type: "section",
      block_id: "b_section",
      text: { type: "mrkdwn", text: "Team" },
      accessory: { type: "static_select", action_id: "team", options: [opt("x"), opt("y")] },
    },
    input("b_radio", { type: "radio_buttons", action_id: "mood", options: [opt("1"), opt("2")] }),
    input("b_checks", { type: "checkboxes", action_id: "tags", options: [opt("a"), opt("b")] }),
    input("b_multi", {
      type: "multi_static_select",
      action_id: "days",
      options: [opt("mon"), opt("tue")],
    }),
    input("b_text", { type: "plain_text_input", action_id: "note" }),
  ];
  const { container } = await mount(
    Message,
    messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
  );

  await click(buttonByText(container, "Start"));

  // static_select: open, then the browser's mousedown + click on the option's text
  const select = container.querySelector("#team");
  await click(select.querySelector("#static_select_dropdown_button"));
  const option_text = [
    ...select.querySelectorAll(
      "#static_select_popup p, #static_select_popup div, #static_select_popup button",
    ),
  ]
    .filter((el) => el.textContent === "Option y")
    .pop();
  await act(async () => {
    option_text.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
  });
  await click(option_text);
  // the chosen option replaces the placeholder
  assert.match(select.textContent, /Option y/);

  const radios = container.querySelectorAll('#mood input[type="radio"]');
  await click(radios[0]);
  await click(radios[1]);

  const checks = container.querySelectorAll('#tags input[type="checkbox"]');
  await click(checks[1]);
  await click(checks[0]);

  const multi = container.querySelector("#days");
  await click(multi.querySelector("#static_select_dropdown_button"));
  const multi_checks = multi.querySelectorAll('#static_select_popup input[type="checkbox"]');
  await click(multi_checks[1]);

  await type(container.querySelector("#note input"), "hello");

  assert.deepEqual(actions, [
    { type: "button", block_id: "b_actions", action_id: "start", value: "go" },
    { type: "static_select", block_id: "b_section", action_id: "team", selected_option: opt("y") },
    { type: "radio_buttons", block_id: "b_radio", action_id: "mood", selected_option: opt("1") },
    { type: "radio_buttons", block_id: "b_radio", action_id: "mood", selected_option: opt("2") },
    { type: "checkboxes", block_id: "b_checks", action_id: "tags", selected_options: [opt("b")] },
    {
      type: "checkboxes",
      block_id: "b_checks",
      action_id: "tags",
      selected_options: [opt("b"), opt("a")],
    },
    {
      type: "multi_static_select",
      block_id: "b_multi",
      action_id: "days",
      selected_options: [opt("tue")],
    },
    { type: "plain_text_input", block_id: "b_text", action_id: "note", value: "hello" },
  ]);
});

// ---- url buttons ------------------------------------------------------------------------

const urlButton = (url, extra = {}) => ({
  type: "actions",
  block_id: "links",
  elements: [{ type: "button", action_id: "open", url, text: text("Open"), ...extra }],
});

test("with onAction a url button reports the url and never opens it", async () => {
  const opened = stubWindowOpen();
  const actions = [];
  const hooks = { onAction: (a) => actions.push(a) };
  const { container } = await mount(
    Message,
    messageProps([urlButton("https://example.com")], { hooks }),
  );
  const button = buttonByText(container, "Open");

  await click(button);

  // Keyboard activation: a browser turns Enter/Space on a <button> into a click with detail 0
  // (happy-dom does not synthesize it), and the component must not listen for keys itself.
  await act(async () => {
    button.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    button.dispatchEvent(new window.MouseEvent("click", { bubbles: true, detail: 0 }));
  });

  assert.equal(opened.length, 0);
  assert.equal(actions.length, 2);
  assert.deepEqual(actions[0], {
    type: "button",
    block_id: "links",
    action_id: "open",
    url: "https://example.com",
  });
});

test("with onAction a url button behind a confirm dialog reports only after confirming", async () => {
  const opened = stubWindowOpen();
  const actions = [];
  const confirm = {
    title: text("Sure?"),
    text: text("Leaving"),
    confirm: text("Yes"),
    deny: text("No"),
  };
  const { container } = await mount(
    Message,
    messageProps([urlButton("https://example.com", { confirm })], {
      hooks: { onAction: (a) => actions.push(a) },
    }),
  );

  await click(buttonByText(container, "Open"));
  assert.equal(actions.length, 0);
  await click(buttonByText(container, "Yes"));

  assert.equal(opened.length, 0);
  assert.equal(actions.length, 1);
  assert.equal(actions[0].url, "https://example.com");
});

test("without onAction a url button opens only URLs that pass urlTransform, without an opener", async () => {
  const opened = stubWindowOpen();
  const { container } = await mount(
    Message,
    messageProps([
      urlButton("javascript:alert(1)"),
      { ...urlButton("https://example.com"), block_id: "links2" },
    ]),
  );
  const [bad, good] = [...container.querySelectorAll("button")].filter(
    (b) => b.textContent === "Open",
  );

  await click(bad);
  assert.equal(opened.length, 0);
  await click(good);
  // noopener: the new tab gets no window.opener handle back to the host page
  assert.deepEqual(opened, [["https://example.com", "_blank", "noopener,noreferrer"]]);
});

// ---- element state ----------------------------------------------------------------------

const checkboxBlock = (block_id) =>
  input(block_id, { type: "checkboxes", action_id: `cb_${block_id}`, options: [opt("a")] });

test("element state stays with its block_id when a block is inserted above it", async () => {
  const props = (blocks) => ({ view: { title: text("Survey"), blocks }, theme: "light" });
  const { container, rerender } = await mount(Modal, props([checkboxBlock("q1")]));

  await click(container.querySelector("#cb_q1 input"));
  assert.equal(container.querySelector("#cb_q1 input").checked, true);

  await rerender(props([checkboxBlock("q0"), checkboxBlock("q1")]));
  assert.equal(container.querySelector("#cb_q0 input").checked, false);
  assert.equal(container.querySelector("#cb_q1 input").checked, true);
});

test("local state resets when initial_option changes", async () => {
  const blocks = (initial) => [
    input("q", {
      type: "radio_buttons",
      action_id: "r",
      options: [opt("1"), opt("2"), opt("3")],
      ...(initial ? { initial_option: opt(initial) } : {}),
    }),
  ];
  // option index of each checked radio (ids are instance-scoped, see the label test below)
  const checked = (c) =>
    [...c.querySelectorAll("#r input")].flatMap((input, i) => (input.checked ? [i] : []));
  const { container, rerender } = await mount(Message, messageProps(blocks("1")));

  await click(container.querySelectorAll("#r input")[1]);
  assert.deepEqual(checked(container), [1]);

  // an unrelated rerender keeps the user's pick
  await rerender(messageProps(blocks("1")));
  assert.deepEqual(checked(container), [1]);

  await rerender(messageProps(blocks("3")));
  assert.deepEqual(checked(container), [2]);
});

// ---- input block ------------------------------------------------------------------------

const textInput = (extra = {}, block = {}) =>
  input("t", { type: "plain_text_input", action_id: "p", ...extra }, block);

test("an optional input block appends a secondary-coloured (optional)", () => {
  assert.match(
    render([textInput({}, { optional: true })]),
    /Label t<span class="[^"]*text-black-secondary[^"]*"> \(optional\)<\/span>/,
  );
  assert.doesNotMatch(render([textInput()]), /\(optional\)/);
});

test("the input label is plain text: no mrkdwn, emoji only", () => {
  const out = render([
    input(
      "t",
      { type: "plain_text_input", action_id: "p" },
      {
        label: text("Rate *this* _week_ ~ok~ :smile:"),
      },
    ),
  ]);
  assert.match(out, /Rate \*this\* _week_ ~ok~ /);
  assert.match(out, /😄/);
  assert.doesNotMatch(out, /<(strong|b|em|i|del|s)\b/);
});

test("plain_text_input is single-line unless multiline, and is named by the block label", () => {
  const single = render([textInput()]);
  assert.match(single, /<input[^>]*aria-label="Label t"/);
  assert.match(single, /<input[^>]*type="text"/);
  assert.doesNotMatch(single, /<textarea/);

  const multi = render([textInput({ multiline: true })]);
  assert.match(multi, /<textarea[^>]*aria-label="Label t"/);
  assert.doesNotMatch(multi, /Select an item/);
});

test("the enter hint shows only when enter dispatches an action", () => {
  const hint = /Please &#x27;enter&#x27; to submit/;
  const config = (trigger_actions_on) => ({ dispatch_action_config: { trigger_actions_on } });

  assert.doesNotMatch(render([textInput()]), hint);
  assert.doesNotMatch(render([textInput({}, { dispatch_action: false })]), hint);
  assert.match(render([textInput({}, { dispatch_action: true })]), hint);
  assert.match(render([textInput(config(["on_enter_pressed"]), { dispatch_action: true })]), hint);
  assert.match(
    render([
      textInput(config(["on_character_entered", "on_enter_pressed"]), { dispatch_action: true }),
    ]),
    hint,
  );
  assert.doesNotMatch(
    render([textInput(config(["on_character_entered"]), { dispatch_action: true })]),
    hint,
  );
  assert.doesNotMatch(
    render([
      input(
        "r",
        { type: "radio_buttons", action_id: "x", options: [opt("1")] },
        {
          dispatch_action: true,
        },
      ),
    ]),
    hint,
  );
});

// ---- review round 1 ---------------------------------------------------------------------

const labelByText = (root, t) =>
  [...root.querySelectorAll("label")].find((l) => l.textContent === t);
const confirmObject = {
  title: text("Sure?"),
  text: text("Really"),
  confirm: text("Yes"),
  deny: text("No"),
};

test("the hooks prop is current: replacing or removing onAction never calls an old handler", async () => {
  const opened = stubWindowOpen();
  const calls = [];
  const handler = (name) => (a) => calls.push([name, a.action_id]);
  const blocks = [
    {
      type: "actions",
      block_id: "b",
      elements: [
        { type: "button", action_id: "go", text: text("Go") },
        { type: "button", action_id: "link", url: "https://example.com", text: text("Link") },
        { type: "static_select", action_id: "pick", options: [opt("x"), opt("y")] },
      ],
    },
  ];
  const props = (onAction) => messageProps(blocks, onAction ? { hooks: { onAction } } : {});
  const { container, rerender } = await mount(Message, props(handler("A")));

  const interact = async () => {
    await click(buttonByText(container, "Go"));
    await click(container.querySelector("#pick #static_select_dropdown_button"));
    const option = [...container.querySelectorAll("#pick #static_select_popup button")]
      .filter((el) => el.textContent === "Option x")
      .pop();
    await click(option);
    await click(buttonByText(container, "Link"));
  };

  await interact();
  await rerender(props(handler("B")));
  await interact();
  await rerender(props(undefined));
  await interact();
  await rerender(props(handler("C")));
  await interact();

  const each = (name) => [
    [name, "go"],
    [name, "pick"],
    [name, "link"],
  ];
  assert.deepEqual(calls, [...each("A"), ...each("B"), ...each("C")]);
  // with no hook the url button is back to opening the (filtered) url itself
  assert.deepEqual(opened, [["https://example.com", "_blank", "noopener,noreferrer"]]);
});

test("radio and checkbox labels select their own input across blocks and mounted instances", async () => {
  const blocks = (with_ids) => [
    input(with_ids ? "q1" : undefined, {
      type: "radio_buttons",
      action_id: "answer",
      options: [opt("1"), opt("2")],
    }),
    input(with_ids ? "q2" : undefined, {
      type: "radio_buttons",
      action_id: "answer",
      options: [opt("1"), opt("2")],
    }),
    input(with_ids ? "q3" : undefined, {
      type: "checkboxes",
      action_id: "tags",
      options: [opt("a")],
    }),
    input(with_ids ? "q4" : undefined, {
      type: "checkboxes",
      action_id: "tags",
      options: [opt("a")],
    }),
  ];
  const checked = (root) => [...root.querySelectorAll("input")].map((i) => i.checked);

  // two blocks sharing action_id and options: a label click picks its own block's input
  const actions = [];
  const { container } = await mount(
    Message,
    messageProps(blocks(true), { hooks: { onAction: (a) => actions.push(a) } }),
  );
  const q2 = container.querySelector("#q2");
  await click(labelByText(q2, "Option 2"));
  await click(labelByText(container.querySelector("#q4"), "Option a"));
  assert.deepEqual(checked(container), [false, false, false, true, false, true]);
  assert.deepEqual(actions, [
    { type: "radio_buttons", block_id: "q2", action_id: "answer", selected_option: opt("2") },
    { type: "checkboxes", block_id: "q4", action_id: "tags", selected_options: [opt("a")] },
  ]);

  // two mounted views with identical blocks and no block_id stay independent
  const first = await mount(Message, messageProps(blocks(false)));
  const second = await mount(Message, messageProps(blocks(false)));
  await click(labelByText(first.container, "Option 1"));
  await click(labelByText(second.container, "Option 2"));
  await click(labelByText(second.container, "Option a"));
  assert.deepEqual(checked(first.container), [true, false, false, false, false, false]);
  assert.deepEqual(checked(second.container), [false, true, false, false, true, false]);
  const names = (root) => [...root.querySelectorAll('input[type="radio"]')].map((i) => i.name);
  assert.equal(new Set([...names(first.container), ...names(second.container)]).size, 4);
});

test("radio_buttons and multi_static_select with confirm change and report only on confirm", async () => {
  const actions = [];
  const blocks = [
    input("r", {
      type: "radio_buttons",
      action_id: "mood",
      options: [opt("1"), opt("2")],
      initial_option: opt("1"),
      confirm: confirmObject,
    }),
    input("m", {
      type: "multi_static_select",
      action_id: "days",
      options: [opt("mon"), opt("tue")],
      confirm: confirmObject,
    }),
  ];
  const { container } = await mount(
    Message,
    messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
  );
  const radios = () => [...container.querySelectorAll("#mood input")].map((i) => i.checked);
  const dialog = () => container.querySelector(".slack_blocks_to_jsx__confirm_dialog");

  await click(container.querySelectorAll("#mood input")[1]);
  assert.ok(dialog());
  assert.deepEqual(radios(), [true, false]);
  await click(buttonByText(container, "No"));
  assert.equal(dialog(), null);
  assert.deepEqual(radios(), [true, false]);
  await click(container.querySelectorAll("#mood input")[1]);
  await click(buttonByText(container, "Yes"));
  assert.deepEqual(radios(), [false, true]);

  const multi = container.querySelector("#days");
  await click(multi.querySelector("#static_select_dropdown_button"));
  const boxes = () => [...multi.querySelectorAll("#static_select_popup input")];
  await click(boxes()[0]);
  await click(buttonByText(container, "No"));
  assert.deepEqual(
    boxes().map((b) => b.checked),
    [false, false],
  );
  await click(boxes()[0]);
  await click(buttonByText(container, "Yes"));
  assert.deepEqual(
    boxes().map((b) => b.checked),
    [true, false],
  );
  // deselecting is confirmed too
  await click(boxes()[0]);
  await click(buttonByText(container, "No"));
  assert.deepEqual(
    boxes().map((b) => b.checked),
    [true, false],
  );
  await click(boxes()[0]);
  await click(buttonByText(container, "Yes"));
  assert.deepEqual(
    boxes().map((b) => b.checked),
    [false, false],
  );

  assert.deepEqual(actions, [
    { type: "radio_buttons", block_id: "r", action_id: "mood", selected_option: opt("2") },
    {
      type: "multi_static_select",
      block_id: "m",
      action_id: "days",
      selected_options: [opt("mon")],
    },
    { type: "multi_static_select", block_id: "m", action_id: "days", selected_options: [] },
  ]);
});

test("actions elements keep state by action_id on reorder", async () => {
  const box = (action_id) => ({ type: "checkboxes", action_id, options: [opt(action_id)] });
  const blocks = (ids) => [{ type: "actions", block_id: "acts", elements: ids.map(box) }];
  const { container, rerender } = await mount(Message, messageProps(blocks(["a", "b"])));

  await click(container.querySelector("#a input"));
  await rerender(messageProps(blocks(["b", "a"])));
  assert.equal(container.querySelector("#a input").checked, true);
  assert.equal(container.querySelector("#b input").checked, false);

  // replacing an element with another action_id does not inherit the old one's state
  await rerender(messageProps(blocks(["b", "c"])));
  assert.equal(container.querySelector("#c input").checked, false);
});

test("multi_static_select drops picks whose option vanished or that exceed max_selected_items", async () => {
  const actions = [];
  const blocks = (options, max) => [
    input("m", {
      type: "multi_static_select",
      action_id: "days",
      options: options.map(opt),
      ...(max ? { max_selected_items: max } : {}),
    }),
  ];
  const props = (options, max) =>
    messageProps(blocks(options, max), { hooks: { onAction: (a) => actions.push(a) } });
  const { container, rerender } = await mount(Message, props(["x", "y", "z"], 1));
  const multi = () => container.querySelector("#days");
  const toggle = async (value) => {
    if (!multi().querySelector("#static_select_popup"))
      await click(multi().querySelector("#static_select_dropdown_button"));
    const label = labelByText(multi(), `Option ${value}`);
    await click(label.querySelector("input"));
  };

  await toggle("x");
  // the host removes the picked option: the pick goes, and max=1 no longer blocks a new one
  await rerender(props(["y", "z"], 1));
  assert.match(multi().textContent, /Select options/);
  await toggle("y");
  assert.match(multi().textContent, /1 selected/);
  // a reappearing option does not resurrect its old pick
  await rerender(props(["x", "y", "z"], 1));
  assert.equal(labelByText(multi(), "Option x").querySelector("input").checked, false);

  // lowering the limit trims the selection to fit
  await rerender(props(["x", "y", "z"], 2));
  await toggle("z");
  await rerender(props(["x", "y", "z"], 1));
  assert.match(multi().textContent, /1 selected/);
  await toggle("x"); // blocked by the limit
  await toggle("y"); // deselect the remaining pick

  assert.deepEqual(
    actions.map((a) => a.selected_options.map((o) => o.value)),
    [["x"], ["y"], ["y", "z"], []],
  );
});

test("static and multi selects are keyboard operable, named and keep focus", async () => {
  const actions = [];
  const blocks = [
    input("s", { type: "static_select", action_id: "team", options: [opt("x"), opt("y")] }),
    input("m", { type: "multi_static_select", action_id: "days", options: [opt("mon")] }),
  ];
  const form = document.createElement("form");
  document.body.appendChild(form);
  const container = document.createElement("div");
  form.appendChild(container);
  const root = createRoot(container);
  await act(async () =>
    root.render(
      React.createElement(
        Message,
        messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
      ),
    ),
  );
  const key = async (el, k, init = {}) => {
    const event = new window.KeyboardEvent("keydown", {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    await act(async () => el.dispatchEvent(event));
    return event.defaultPrevented;
  };
  // A browser turns Enter/Space on a focused <button> into a click (happy-dom does not).
  const press = async (el) => {
    el.focus();
    await click(el);
  };

  const select = container.querySelector("#team");
  const trigger = select.querySelector("#static_select_dropdown_button");
  const search = select.querySelector('input[type="text"]');
  assert.equal(trigger.getAttribute("aria-label"), "Label s");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(trigger.hasAttribute("aria-haspopup"), false);
  assert.notEqual(search.getAttribute("tabindex"), "-1");

  await press(trigger);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  const popup = select.querySelector("#static_select_popup");
  assert.equal(popup.getAttribute("aria-label"), "Label s");
  // plain buttons, no listbox promising arrow-key navigation
  assert.equal(select.querySelector('[role="listbox"], [role="option"]'), null);
  const options = popup.querySelectorAll("button");
  assert.equal(options.length, 2);
  // the open list follows the trigger in tab order
  assert.ok(trigger.compareDocumentPosition(options[0]) & window.Node.DOCUMENT_POSITION_FOLLOWING);

  // choosing closes the list and hands focus back to the trigger, not the body
  await press(options[1]);
  assert.equal(select.querySelector("#static_select_popup"), null);
  assert.match(select.textContent, /Option y/);
  assert.equal(document.activeElement, trigger);

  await press(trigger);
  assert.equal(
    select.querySelector('#static_select_popup [aria-current="true"]').textContent,
    "Option y",
  );
  await press(select.querySelectorAll("#static_select_popup button")[0]);
  assert.match(select.textContent, /Option x/);
  assert.equal(document.activeElement, trigger);

  // Escape from inside the list closes it and keeps focus on the trigger
  await press(trigger);
  const first = select.querySelector("#static_select_popup button");
  first.focus();
  await key(first, "Escape");
  assert.equal(select.querySelector("#static_select_popup"), null);
  assert.equal(document.activeElement, trigger);

  // Enter in the search field never submits the host form, but an IME commit is left alone
  assert.equal(await key(search, "Enter"), true);
  assert.equal(await key(search, "Enter", { isComposing: true }), false);

  const multi = container.querySelector("#days");
  const multi_trigger = multi.querySelector("#static_select_dropdown_button");
  assert.equal(multi_trigger.getAttribute("aria-label"), "Label m");
  assert.equal(multi_trigger.hasAttribute("aria-haspopup"), false);
  await press(multi_trigger);
  assert.equal(multi_trigger.getAttribute("aria-expanded"), "true");
  const box = multi.querySelector('[role="group"] input');
  box.focus();
  await key(box, "Enter");
  assert.match(multi.textContent, /1 selected/);
  assert.equal(document.activeElement, box);
  await key(box, "Escape");
  assert.equal(multi.querySelector("#static_select_popup"), null);
  assert.equal(document.activeElement, multi_trigger);
  assert.equal(await key(multi.querySelector('input[type="text"]'), "Enter"), true);

  assert.deepEqual(
    actions.map((a) => a.action_id),
    ["team", "team", "days"],
  );
});

test("picking after a partial search clears the query and shows the pick", async () => {
  const actions = [];
  const blocks = [
    input("s", {
      type: "static_select",
      action_id: "team",
      options: [opt("alpha"), opt("beta")],
    }),
    input("m", {
      type: "multi_static_select",
      action_id: "days",
      options: [opt("mon"), opt("tue")],
    }),
  ];
  const { container } = await mount(
    Message,
    messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
  );
  const outside = () =>
    act(async () => {
      document.body.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
    });

  const select = container.querySelector("#team");
  const search = select.querySelector('input[type="text"]');
  const trigger = select.querySelector("#static_select_dropdown_button");
  const shown = () =>
    [...select.querySelectorAll("#static_select_popup button")].filter((el) =>
      /^Option \w+$/.test(el.textContent),
    );
  await click(trigger);
  await type(search, "bet");
  assert.deepEqual([...new Set(shown().map((el) => el.textContent))], ["Option beta"]);
  await click(shown().pop());
  assert.equal(search.value, "");
  assert.match(select.textContent, /Option beta/);
  assert.deepEqual(actions[0].selected_option, opt("beta"));
  // reopening shows every option again
  await click(trigger);
  assert.equal(new Set(shown().map((el) => el.textContent)).size, 2);

  // closing without a pick also drops the query
  await type(search, "alp");
  await outside();
  assert.equal(search.value, "");
  assert.match(select.textContent, /Option beta/);

  // multi-select keeps the query while open, then shows the committed selection on close
  const multi = container.querySelector("#days");
  const multi_search = multi.querySelector('input[type="text"]');
  await type(multi_search, "tu");
  await click(multi.querySelector("#static_select_popup input"));
  assert.equal(multi_search.value, "tu");
  await outside();
  assert.equal(multi_search.value, "");
  assert.match(multi.textContent, /1 selected/);
});

test("Enter in a single-line plain_text_input does not submit a host form", async () => {
  const actions = [];
  const form = document.createElement("form");
  const container = document.createElement("div");
  form.appendChild(container);
  document.body.appendChild(form);
  const root = createRoot(container);
  await act(async () =>
    root.render(
      React.createElement(
        Message,
        messageProps(
          [
            textInput({}, { dispatch_action: true }),
            input("ml", { type: "plain_text_input", action_id: "long", multiline: true }),
          ],
          { hooks: { onAction: (a) => actions.push(a) } },
        ),
      ),
    ),
  );
  const enter = (el) => {
    const event = new window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    act(() => el.dispatchEvent(event));
    return event.defaultPrevented;
  };

  const single = container.querySelector("#p input");
  await type(single, "hi");
  assert.equal(enter(single), true);
  // multiline keeps Enter for new lines
  assert.equal(enter(container.querySelector("#long textarea")), false);
  // Enter adds no action; the per-change report is unchanged
  assert.deepEqual(actions, [
    { type: "plain_text_input", block_id: "t", action_id: "p", value: "hi" },
  ]);
});

// ---- review round 2 ---------------------------------------------------------------------

const yes = (container) => click(buttonByText(container, "Yes"));
const dialogOpen = (container) => !!container.querySelector(".slack_blocks_to_jsx__confirm_dialog");

test("a pending confirm uses the hooks current at confirm time and dies with its confirm", async () => {
  const calls = [];
  const handler = (name) => (a) => calls.push([name, a.action_id]);
  const blocks = (with_confirm = true) => [
    input("r", {
      type: "radio_buttons",
      action_id: "mood",
      options: [opt("1"), opt("2")],
      ...(with_confirm ? { confirm: confirmObject } : {}),
    }),
    input("m", {
      type: "multi_static_select",
      action_id: "days",
      options: [opt("mon"), opt("tue")],
      ...(with_confirm ? { confirm: confirmObject } : {}),
    }),
  ];
  const props = (onAction, with_confirm) =>
    messageProps(blocks(with_confirm), onAction ? { hooks: { onAction } } : {});
  const { container, rerender } = await mount(Message, props(handler("A")));
  const radio = (i) => container.querySelectorAll("#mood input")[i];
  const box = async (i) => {
    if (!container.querySelector("#days #static_select_popup"))
      await click(container.querySelector("#days #static_select_dropdown_button"));
    return container.querySelectorAll("#days #static_select_popup input")[i];
  };

  // A -> B while the dialog is open
  await click(radio(1));
  await rerender(props(handler("B")));
  await yes(container);
  await click(await box(0));
  await rerender(props(handler("B2")));
  await yes(container);

  // A -> no hooks while the dialog is open: the choice applies, nothing is reported
  await rerender(props(handler("C")));
  await click(radio(0));
  await rerender(props(undefined));
  await yes(container);
  assert.equal(radio(0).checked, true);
  await rerender(props(handler("D")));
  await click(await box(1));
  await rerender(props(undefined));
  await yes(container);
  assert.deepEqual(calls, [
    ["B", "mood"],
    ["B2", "days"],
  ]);

  // removing confirm drops the pending choice; restoring it does not bring the dialog back
  await rerender(props(handler("E")));
  await click(radio(1));
  assert.equal(dialogOpen(container), true);
  await rerender(props(handler("E"), false));
  assert.equal(dialogOpen(container), false);
  await rerender(props(handler("E")));
  assert.equal(dialogOpen(container), false);
  assert.equal(radio(0).checked, true);
  assert.equal(calls.length, 2);
});

test("a pending confirm is dropped when the host removes the option or lowers the limit", async () => {
  const actions = [];
  const blocks = ({ options = ["1", "2"], max = 2, initial } = {}) => [
    input("r", {
      type: "radio_buttons",
      action_id: "radio",
      options: options.map(opt),
      confirm: confirmObject,
      ...(initial ? { initial_option: opt(initial) } : {}),
    }),
    input("c", {
      type: "checkboxes",
      action_id: "checks",
      options: options.map(opt),
      confirm: confirmObject,
    }),
    input("s", {
      type: "static_select",
      action_id: "single",
      options: options.map(opt),
      confirm: confirmObject,
    }),
    input("m", {
      type: "multi_static_select",
      action_id: "multi",
      options: ["1", "2", "3"].map(opt),
      max_selected_items: max,
      confirm: confirmObject,
    }),
  ];
  const props = (o) => messageProps(blocks(o), { hooks: { onAction: (a) => actions.push(a) } });
  const { container, rerender } = await mount(Message, props());
  const checked = (sel) => [...container.querySelectorAll(sel)].map((i) => i.checked);

  // radio: option 2 removed while its confirm is open
  await click(container.querySelectorAll("#radio input")[1]);
  await rerender(props({ options: ["1"] }));
  await yes(container);
  assert.deepEqual(checked("#radio input"), [false]);
  assert.deepEqual(actions, []);
  await rerender(props());

  // checkboxes: same
  await click(container.querySelectorAll("#checks input")[1]);
  await rerender(props({ options: ["1"] }));
  await yes(container);
  assert.deepEqual(checked("#checks input"), [false]);
  assert.deepEqual(actions, []);
  await rerender(props());

  // static_select: same
  await click(container.querySelector("#single #static_select_dropdown_button"));
  await click(container.querySelectorAll("#single #static_select_popup button")[1]);
  await rerender(props({ options: ["1"] }));
  await yes(container);
  assert.doesNotMatch(container.querySelector("#single").textContent, /Option 2/);
  assert.deepEqual(actions, []);
  await rerender(props());

  // multi_static_select: the limit drops to 1 while a second pick waits for confirm
  const multi = container.querySelector("#multi");
  await click(multi.querySelector("#static_select_dropdown_button"));
  await click(multi.querySelectorAll("#static_select_popup input")[0]);
  await yes(container);
  await click(multi.querySelectorAll("#static_select_popup input")[1]);
  await rerender(props({ max: 1 }));
  await yes(container);
  assert.deepEqual(checked("#multi #static_select_popup input"), [true, false, false]);

  // a new initial_option (the host's own change) cancels the pending choice outright
  await click(container.querySelectorAll("#radio input")[1]);
  await rerender(props({ initial: "1", max: 1 }));
  assert.equal(dialogOpen(container), false);
  assert.deepEqual(checked("#radio input"), [true, false]);

  // only the one valid multi pick was ever reported
  assert.deepEqual(actions, [
    {
      type: "multi_static_select",
      block_id: "m",
      action_id: "multi",
      selected_options: [opt("1")],
    },
  ]);
});

test("a blank input label falls back to the placeholder as the accessible name", () => {
  const blank = (element) => input("q", element, { label: text(" ") });
  const out = render([
    blank({ type: "plain_text_input", action_id: "why", placeholder: text("Why?") }),
    blank({
      type: "static_select",
      action_id: "s",
      placeholder: text("Pick a team"),
      options: [opt("x")],
    }),
    blank({
      type: "multi_static_select",
      action_id: "m",
      placeholder: text("Pick days"),
      options: [opt("x")],
    }),
    blank({ type: "plain_text_input", action_id: "bare" }),
  ]);
  assert.match(out, /<input[^>]*aria-label="Why\?"/);
  assert.match(out, /<button[^>]*aria-label="Pick a team"/);
  assert.match(out, /<button[^>]*aria-label="Pick days"/);
  assert.match(out, /<input[^>]*aria-label="Write something"/);
  assert.doesNotMatch(out, /aria-label=" "/);
});

test("Enter that commits an IME composition is not blocked in a plain_text_input", async () => {
  const { container } = await mount(Message, messageProps([textInput()]));
  const field = container.querySelector("#p input");
  const enter = (init) => {
    const event = new window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
      ...init,
    });
    act(() => field.dispatchEvent(event));
    return event.defaultPrevented;
  };
  assert.equal(enter({ isComposing: true }), false);
  assert.equal(enter({ keyCode: 229 }), false);
  assert.equal(enter({}), true);
});

// ---- review round 3 ---------------------------------------------------------------------

test("a pending button confirm is cancelled when its value or url changes", async () => {
  const calls = [];
  const handler = (name) => (a) => calls.push([name, a.value, a.url]);
  const blocks = (value, url) => [
    {
      type: "actions",
      block_id: "b",
      elements: [
        {
          type: "button",
          action_id: "act",
          text: text("Do it"),
          value,
          ...(url ? { url } : {}),
          confirm: confirmObject,
        },
      ],
    },
  ];
  const props = (value, url, name = "A") =>
    messageProps(blocks(value, url), { hooks: { onAction: handler(name) } });
  const { container, rerender } = await mount(Message, props("item-1", "https://a.example"));
  const open = () => click(buttonByText(container, "Do it"));

  // unchanged definition: the confirmed action goes through
  await open();
  await rerender(props("item-1", "https://a.example"));
  await yes(container);

  // same action_id and url, different value: the pending confirm is gone
  await open();
  await rerender(props("item-2", "https://a.example"));
  assert.equal(dialogOpen(container), false);

  // same value, different url: gone too
  await open();
  await rerender(props("item-2", "https://b.example"));
  assert.equal(dialogOpen(container), false);

  // cancel reports nothing
  await open();
  await click(buttonByText(container, "No"));

  // hooks replaced while open: the current hook gets the (unchanged) action
  await open();
  await rerender(props("item-2", "https://b.example", "B"));
  await yes(container);

  assert.deepEqual(calls, [
    ["A", "item-1", "https://a.example"],
    ["B", "item-2", "https://b.example"],
  ]);
});

test("select option labels are literal plain text with no link inside the option", async () => {
  const actions = [];
  const label = "https://example.com *bold* _it_ :smile:";
  const literal = "https://example.com *bold* _it_ 😄";
  const option = { text: text(label), value: "v" };
  const blocks = [
    input("s", { type: "static_select", action_id: "single", options: [option, opt("x")] }),
    input("m", { type: "multi_static_select", action_id: "multi", options: [option] }),
  ];
  const { container } = await mount(
    Message,
    messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
  );

  const single = container.querySelector("#single");
  await click(single.querySelector("#static_select_dropdown_button"));
  const button = single.querySelector("#static_select_popup button");
  assert.equal(button.textContent, literal);
  assert.equal(button.querySelector("a, button, input, strong, em, b, i"), null);
  await click(button);
  // the chosen label is literal too
  assert.ok(single.textContent.includes(literal));
  assert.equal(single.querySelector("a"), null);

  const multi = container.querySelector("#multi");
  await click(multi.querySelector("#static_select_dropdown_button"));
  const row = multi.querySelector("#static_select_popup label");
  assert.equal(row.textContent, literal);
  assert.equal(row.querySelector("a, button, strong, em, b, i"), null);
  await click(row.querySelector("input"));

  assert.deepEqual(actions, [
    { type: "static_select", block_id: "s", action_id: "single", selected_option: option },
    { type: "multi_static_select", block_id: "m", action_id: "multi", selected_options: [option] },
  ]);
});

// ---- Modal state (view_submission) ------------------------------------------------------

test("Modal onSubmit gets Slack's view.state: initial values, edits, and nothing stale", async () => {
  const submits = [];
  const blocks = (withNote) => [
    input("b_team", {
      type: "static_select",
      action_id: "team",
      options: [opt("x"), opt("y")],
      initial_option: opt("x"),
    }),
    input("b_tags", { type: "checkboxes", action_id: "tags", options: [opt("a"), opt("b")] }),
    input("b_when", { type: "datepicker", action_id: "day" }),
    ...(withNote ? [input("b_note", { type: "plain_text_input", action_id: "note" })] : []),
    // no block_id: Slack would generate one, the library cannot, so it is left out
    { type: "input", label: text("Anon"), element: { type: "email_text_input", action_id: "e" } },
  ];
  const props = (withNote, submit_disabled) => ({
    view: {
      type: "modal",
      title: text("Form"),
      submit: text("Send"),
      submit_disabled,
      blocks: blocks(withNote),
    },
    theme: "light",
    onSubmit: (state) => submits.push(state),
  });
  const { container, rerender } = await mount(Modal, props(true));

  await click(buttonByText(container, "Send"));
  assert.deepEqual(submits[0], {
    values: {
      b_team: { team: { type: "static_select", selected_option: opt("x") } },
      b_tags: { tags: { type: "checkboxes", selected_options: [] } },
      b_when: { day: { type: "datepicker", selected_date: null } },
      b_note: { note: { type: "plain_text_input", value: null } },
    },
  });

  await click(container.querySelectorAll('#tags input[type="checkbox"]')[1]);
  await type(container.querySelector("#day input"), "2026-12-08");
  await type(container.querySelector("#note input"), "hi");
  await click(buttonByText(container, "Send"));
  assert.deepEqual(submits[1].values.b_tags.tags.selected_options, [opt("b")]);
  assert.equal(submits[1].values.b_when.day.selected_date, "2026-12-08");
  assert.equal(submits[1].values.b_note.note.value, "hi");

  // a removed block leaves the state; submit_disabled blocks submitting
  await rerender(props(false, true));
  assert.equal(buttonByText(container, "Send").disabled, true);
  await rerender(props(false, false));
  await click(buttonByText(container, "Send"));
  assert.equal(submits[2].values.b_note, undefined);
  // the submitted object is a snapshot, not the live store
  assert.equal(submits[0].values.b_tags.tags.selected_options.length, 0);
});

test("text, date, time, datetime and overflow elements report through onAction", async () => {
  const opened = stubWindowOpen();
  const actions = [];
  const blocks = [
    input("b_email", { type: "email_text_input", action_id: "email" }),
    input("b_url", { type: "url_text_input", action_id: "site" }),
    input("b_num", { type: "number_input", action_id: "n", is_decimal_allowed: false }),
    input("b_date", { type: "datepicker", action_id: "d" }),
    input("b_time", { type: "timepicker", action_id: "t" }),
    input("b_dt", { type: "datetimepicker", action_id: "dt" }),
    {
      type: "section",
      block_id: "b_more",
      text: { type: "mrkdwn", text: "More" },
      accessory: {
        type: "overflow",
        action_id: "more",
        options: [
          { text: text("Docs"), value: "docs", url: "https://example.com/docs" },
          { text: text("Evil"), value: "evil", url: "javascript:alert(1)" },
        ],
      },
    },
  ];
  const { container } = await mount(
    Message,
    messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }),
  );

  await type(container.querySelector("#email input"), "a@b.co");
  await type(container.querySelector("#site input"), "https://x.y");
  await type(container.querySelector("#n input"), "3");
  await type(container.querySelector("#d input"), "2026-12-08");
  await type(container.querySelector("#t input"), "09:30");
  const [dt_date, dt_time] = container.querySelectorAll("#dt input");
  await type(dt_date, "2026-12-08"); // half a datetime is no value yet: nothing reported
  await type(dt_time, "09:30");

  const pick = async (label) => {
    await click(container.querySelector('#more button[aria-label="More options"]'));
    const item = [...container.querySelectorAll("#more [tabindex]")].find(
      (el) => el.textContent === label,
    );
    await click(item);
  };
  await pick("Docs");
  await pick("Evil");

  assert.deepEqual(
    actions.map(({ block_id, action_id, ...rest }) => rest),
    [
      { type: "email_text_input", value: "a@b.co" },
      { type: "url_text_input", value: "https://x.y" },
      { type: "number_input", value: "3" },
      { type: "datepicker", selected_date: "2026-12-08" },
      { type: "timepicker", selected_time: "09:30" },
      {
        type: "datetimepicker",
        selected_date_time: Math.floor(new Date("2026-12-08T09:30").getTime() / 1000),
      },
      {
        type: "overflow",
        selected_option: { text: text("Docs"), value: "docs", url: "https://example.com/docs" },
        url: "https://example.com/docs",
      },
      // the rejected url is not passed on
      {
        type: "overflow",
        selected_option: { text: text("Evil"), value: "evil", url: "javascript:alert(1)" },
      },
    ],
  );
  assert.deepEqual(
    actions.map((a) => a.block_id),
    ["b_email", "b_url", "b_num", "b_date", "b_time", "b_dt", "b_more", "b_more"],
  );
  assert.equal(opened.length, 0);
});

test("with onAction a url button reports only a url that passed urlTransform", async () => {
  const actions = [];
  const { container } = await mount(
    Message,
    messageProps([urlButton("javascript:alert(1)")], {
      hooks: { onAction: (a) => actions.push(a) },
    }),
  );
  await click(buttonByText(container, "Open"));
  assert.deepEqual(actions, [{ type: "button", block_id: "links", action_id: "open" }]);
});
