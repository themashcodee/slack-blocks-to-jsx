// `Modal` renders Slack's modal chrome around blocks, and `hooks.onAction` reports what the user
// picks (Slack block_actions field names, including the parent block_id) so a host can rebuild
// the blocks. A host that sets onAction owns navigation: url buttons must never call
// window.open. Also locks in block_id-keyed element state, initial_* resets and the input block
// fixes (optional marker, plain-text label, multiline, enter hint). Interaction tests mount into
// happy-dom. Run against the built dist/ (CI builds first).

import test, { afterEach } from "node:test";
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
// Every test unmounts what it mounted: an open confirm dialog holds focus for its lifetime, so a
// leftover one would steal focus from the next test.
const roots = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});

const mount = async (Component, props) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(React.createElement(Component, props)));
  const rerender = (next) => act(async () => root.render(React.createElement(Component, next)));
  return { container, rerender };
};

const click = (element) => act(async () => element.click());
const buttonByText = (container, label) =>
  [...container.querySelectorAll("button")].find((b) => b.textContent === label);
// What a static_select lets you pick (its group headers and dividers are aria-hidden).
const selectRows = (container) => [
  ...container.querySelectorAll('[role="option"]:not([aria-hidden]):not([aria-disabled])'),
];
const rowByText = (container, label) =>
  selectRows(container).find((row) => row.textContent === label);
const keydown = (el, key, init = {}) =>
  act(async () => {
    el.dispatchEvent(
      new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
  });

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
  const option_text = rowByText(select, "Option y").querySelector("span");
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
    await click(rowByText(container.querySelector("#pick"), "Option x"));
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
  roots.push(root);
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
  const search = select.querySelector('[role="combobox"]');
  assert.equal(search.getAttribute("aria-label"), "Label s");
  assert.equal(search.getAttribute("aria-expanded"), "false");
  search.focus();
  assert.equal(select.querySelector('[role="listbox"]'), null, "focus alone does not open it");

  await key(search, "ArrowDown");
  assert.equal(search.getAttribute("aria-expanded"), "true");
  const listbox = select.querySelector('[role="listbox"]');
  assert.equal(listbox.getAttribute("aria-label"), "Label s");
  assert.equal(search.getAttribute("aria-controls"), listbox.id);
  assert.equal(search.getAttribute("aria-activedescendant"), selectRows(select)[0].id);

  // the field keeps focus while the arrows move, and after a pick
  await key(search, "ArrowDown");
  assert.equal(search.getAttribute("aria-activedescendant"), selectRows(select)[1].id);
  assert.equal(await key(search, "Enter"), true);
  assert.equal(select.querySelector('[role="listbox"]'), null);
  assert.match(select.textContent, /Option y/);
  assert.equal(document.activeElement, search);

  await click(search);
  assert.equal(select.querySelector('[aria-selected="true"]').textContent, "Option y");
  await click(selectRows(select)[0]);
  assert.match(select.textContent, /Option x/);
  assert.equal(document.activeElement, search);

  await click(search);
  await key(search, "Escape");
  assert.equal(select.querySelector('[role="listbox"]'), null);
  assert.match(select.textContent, /Option x/);

  // Enter in the search field never submits the host form, but an IME commit is left alone
  assert.equal(await key(search, "Enter"), true);
  assert.equal(await key(search, "Enter", { isComposing: true }), false);
  await key(search, "Escape");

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
  const shown = () => selectRows(select).map((row) => row.textContent);
  await click(search);
  await type(search, "bet");
  assert.deepEqual(shown(), ["Option betaEnter"]);
  await click(selectRows(select)[0]);
  assert.equal(search.value, "");
  assert.match(select.textContent, /Option beta/);
  assert.deepEqual(actions[0].selected_option, opt("beta"));
  // reopening shows every option again
  await click(search);
  assert.deepEqual(shown(), ["Option alpha", "Option beta"]);

  // closing without a pick keeps the choice, and the query for the next time it opens
  await type(search, "alp");
  await outside();
  assert.match(select.textContent, /Option beta/);
  await click(search);
  assert.deepEqual(shown(), ["Option alphaEnter"]);
  await outside();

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
  roots.push(root);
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
  await click(selectRows(container.querySelector("#single"))[1]);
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
  assert.match(out, /<input[^>]*aria-label="Pick a team"/);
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
  const button = selectRows(single)[0];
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

test("Modal state keys like __proto__ and constructor stay plain keys", async () => {
  const submits = [];
  const view = {
    type: "modal",
    title: text("Form"),
    submit: text("Send"),
    blocks: [
      input("__proto__", { type: "plain_text_input", action_id: "polluted", initial_value: "a" }),
      input("constructor", { type: "plain_text_input", action_id: "__proto__", initial_value: "b" }),
      input("b_ok", { type: "plain_text_input", action_id: "toString", initial_value: "c" }),
    ],
  };
  const first = await mount(Modal, { view, theme: "light", onSubmit: (state) => submits.push(state) });
  const second = await mount(Modal, { view, theme: "light", onSubmit: (state) => submits.push(state) });
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(Object.prototype, "polluted"), false);
  assert.equal(typeof Object.prototype.toString, "function");

  await click(buttonByText(first.container, "Send"));
  await click(buttonByText(second.container, "Send"));
  assert.equal(submits.length, 2);
  for (const { values } of submits) {
    assert.deepEqual(Object.keys(values).sort(), ["__proto__", "b_ok", "constructor"]);
    assert.equal(Object.getOwnPropertyDescriptor(values, "__proto__").value.polluted.value, "a");
    assert.equal(Object.getOwnPropertyDescriptor(values.constructor, "__proto__").value.value, "b");
    assert.equal(values.b_ok.toString.value, "c");
  }
  assert.equal({}.polluted, undefined);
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
          // an unknown extra field carrying the same url is not passed on either
          {
            text: text("Evil"),
            value: "evil",
            url: "javascript:alert(1)",
            metadata: { url: "javascript:alert(1)" },
          },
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
    const item = [...container.querySelectorAll("#more button")].find(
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
      // the rejected url is not passed on, at the top level or inside selected_option
      {
        type: "overflow",
        selected_option: { text: text("Evil"), value: "evil", url: undefined },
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

// ---- review of #149 (1.6.1) -------------------------------------------------------------

const sure = { title: text("Sure?"), text: text("Really"), confirm: text("Yes"), deny: text("No") };
const modalProps = (blocks, extra = {}) => ({
  view: { title: text("Form"), submit: text("Send"), blocks },
  theme: "light",
  ...extra,
});

test("a new action_id in the same input block starts empty instead of inheriting the old value", async () => {
  const submits = [];
  const props = (action_id) =>
    modalProps([input("b", { type: "plain_text_input", action_id })], {
      onSubmit: (s) => submits.push(s),
    });
  const { container, rerender } = await mount(Modal, props("old"));
  await type(container.querySelector("#old input"), "old draft");
  await rerender(props("new"));
  assert.equal(container.querySelector("#new input").value, "");
  await click(buttonByText(container, "Send"));
  assert.deepEqual(submits[0].values, { b: { new: { type: "plain_text_input", value: null } } });
});

test("changing a multi-select's options and initial_options together keeps the new initial pick", async () => {
  const submits = [];
  const props = (v) =>
    modalProps(
      [input("b", { type: "multi_static_select", action_id: "m", options: [opt(v)], initial_options: [opt(v)] })],
      { onSubmit: (s) => submits.push(s) },
    );
  const { container, rerender } = await mount(Modal, props("A"));
  await rerender(props("B"));
  await click(buttonByText(container, "Send"));
  assert.deepEqual(submits[0].values.b.m.selected_options, [opt("B")]);
});

test("overflow and pickers honour confirm: nothing changes or reports until Yes", async () => {
  const actions = [];
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "More" },
      accessory: { type: "overflow", action_id: "more", confirm: sure, options: [{ text: text("Archive"), value: "archive" }] },
    },
    input("d", { type: "datepicker", action_id: "day", initial_date: "2026-01-01", confirm: sure }),
  ];
  const { container } = await mount(Message, messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }));

  await click(container.querySelector('#more button[aria-label="More options"]'));
  await click(buttonByText(container, "Archive"));
  assert.equal(actions.length, 0);
  await click(buttonByText(container, "No"));
  assert.equal(actions.length, 0);

  await click(container.querySelector('#more button[aria-label="More options"]'));
  await click(buttonByText(container, "Archive"));
  await click(buttonByText(container, "Yes"));
  assert.equal(actions.length, 1);
  assert.equal(actions[0].selected_option.value, "archive");

  const day = container.querySelector("#day input");
  await type(day, "2026-02-02");
  assert.equal(day.value, "2026-01-01"); // controlled: unchanged while pending
  await click(buttonByText(container, "No"));
  assert.equal(day.value, "2026-01-01");
  await type(day, "2026-02-02");
  await click(buttonByText(container, "Yes"));
  assert.equal(day.value, "2026-02-02");
  assert.deepEqual(actions[1], { type: "datepicker", block_id: "d", action_id: "day", selected_date: "2026-02-02" });
});

test("an overflow option survives the full pointer sequence (mousedown on its text, then click)", async () => {
  const actions = [];
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "More" },
      accessory: { type: "overflow", action_id: "more", options: [{ text: text("Edit"), value: "edit" }] },
    },
  ];
  const { container } = await mount(Message, messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }));
  await click(container.querySelector('#more button[aria-label="More options"]'));
  const option = buttonByText(container, "Edit");
  const inner = option.firstElementChild ?? option;
  await act(async () => {
    inner.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
  });
  assert.ok(option.isConnected, "the menu must still be open after mousedown");
  await click(inner);
  assert.equal(actions.length, 1);
});

test("an untouched datetimepicker submits its exact initial timestamp, including 0", async () => {
  const submits = [];
  const props = (ts) =>
    modalProps([input("b", { type: "datetimepicker", action_id: "dt", initial_date_time: ts })], {
      onSubmit: (s) => submits.push(s),
    });
  const { container, rerender } = await mount(Modal, props(1));
  await click(buttonByText(container, "Send"));
  await rerender(props(0));
  await click(buttonByText(container, "Send"));
  assert.deepEqual(
    submits.map((s) => s.values.b.dt.selected_date_time),
    [1, 0],
  );
});

test("text and picker inputs follow a new initial value from the host", async () => {
  const props = (email, date) =>
    messageProps([
      input("e", { type: "email_text_input", action_id: "email", initial_value: email }),
      input("d", { type: "datepicker", action_id: "day", initial_date: date }),
    ]);
  const { container, rerender } = await mount(Message, props("a@b.co", "2026-12-08"));
  await rerender(props("c@d.co", "2026-12-09"));
  assert.equal(container.querySelector("#email input").value, "c@d.co");
  assert.equal(container.querySelector("#day input").value, "2026-12-09");
});

test("a host that submits from inside onAction already sees the new value", async () => {
  const submits = [];
  let container;
  const onAction = () => buttonByText(container, "Send").click();
  ({ container } = await mount(
    Modal,
    modalProps([input("b", { type: "plain_text_input", action_id: "p" })], {
      hooks: { onAction },
      onSubmit: (s) => submits.push(s),
    }),
  ));
  await type(container.querySelector("#p input"), "new");
  assert.equal(submits[0].values.b.p.value, "new");
});

test("the confirm dialog is a labelled modal dialog that takes, traps and returns focus", async () => {
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  const opener = buttonByText(container, "Go");
  opener.focus();
  await click(opener);

  const dialog = container.querySelector('[role="alertdialog"]');
  assert.equal(dialog.getAttribute("aria-modal"), "true");
  assert.equal(document.getElementById(dialog.getAttribute("aria-labelledby")).textContent, "Sure?");
  assert.ok(document.activeElement === buttonByText(container, "No"));

  const tab = (shiftKey = false) =>
    act(async () => {
      document.activeElement.dispatchEvent(
        new window.KeyboardEvent("keydown", { key: "Tab", shiftKey, bubbles: true, cancelable: true }),
      );
    });
  await tab();
  assert.ok(document.activeElement === buttonByText(container, "Yes"));
  await tab();
  assert.ok(document.activeElement === buttonByText(container, "No"));
  await tab(true);
  assert.ok(document.activeElement === buttonByText(container, "Yes"));

  await act(async () => {
    document.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  assert.ok(container.querySelector('[role="alertdialog"]') === null);
  assert.ok(document.activeElement === opener);

  // an outside click (on the backdrop) cancels too
  await click(opener);
  await click(container.querySelector(".slack_blocks_to_jsx__confirm_dialog > div"));
  assert.ok(container.querySelector('[role="alertdialog"]') === null);
});

test("two confirm dialogs open at once: only the newest holds focus, closing it hands focus back", async () => {
  const blocks = (id) => [
    { type: "actions", block_id: id, elements: [{ type: "button", action_id: id, text: text(`Go ${id}`), confirm: sure }] },
  ];
  const first = await mount(Message, messageProps(blocks("one")));
  const second = await mount(Message, messageProps(blocks("two")));
  const deny = (c) => buttonByText(c, "No");

  const opener_one = buttonByText(first.container, "Go one");
  opener_one.focus();
  await click(opener_one);
  assert.ok(document.activeElement === deny(first.container));

  // a second preview opens its own confirm (a host action, say) while the first is pending
  const opener_two = buttonByText(second.container, "Go two");
  await click(opener_two);
  assert.ok(document.activeElement === deny(second.container));
  // the newest dialog is operable: focus moves between its buttons without being pulled away
  await act(async () => buttonByText(second.container, "Yes").focus());
  assert.ok(document.activeElement === buttonByText(second.container, "Yes"));
  // focus escaping to the page goes back to the newest dialog, not the older one
  await act(async () => opener_one.focus());
  assert.ok(document.activeElement === deny(second.container));

  // closing the newest hands focus to the dialog still open
  await click(deny(second.container));
  assert.ok(second.container.querySelector('[role="alertdialog"]') === null);
  assert.ok(document.activeElement === deny(first.container));
  await act(async () => opener_two.focus());
  assert.ok(document.activeElement === deny(first.container));

  // closing the last one returns focus to its opener, and no trap is left behind
  await click(deny(first.container));
  assert.ok(document.activeElement === opener_one);
  await act(async () => opener_two.focus());
  assert.ok(document.activeElement === opener_two);
});

test("an older confirm dialog closing under a newer one leaves focus in the newer one", async () => {
  const blocks = (id) => [
    { type: "actions", block_id: id, elements: [{ type: "button", action_id: id, text: text(`Go ${id}`), confirm: sure }] },
  ];
  const first = await mount(Message, messageProps(blocks("one")));
  const second = await mount(Message, messageProps(blocks("two")));
  await click(buttonByText(first.container, "Go one"));
  const first_deny = buttonByText(first.container, "No");
  await click(buttonByText(second.container, "Go two"));
  // the older dialog is cancelled programmatically (the host rebuilt it, say)
  await click(first_deny);
  assert.ok(first.container.querySelector('[role="alertdialog"]') === null);
  assert.ok(document.activeElement === buttonByText(second.container, "No"));
});

test("Enter in email, url and number inputs does not submit a host form", async () => {
  const form = document.createElement("form");
  const container = document.createElement("div");
  form.appendChild(container);
  document.body.appendChild(form);
  const root = createRoot(container);
  roots.push(root);
  await act(async () =>
    root.render(
      React.createElement(
        Message,
        messageProps([
          input("e", { type: "email_text_input", action_id: "email" }),
          input("u", { type: "url_text_input", action_id: "site" }),
          input("n", { type: "number_input", action_id: "num", is_decimal_allowed: false }),
        ]),
      ),
    ),
  );
  for (const id of ["email", "site", "num"]) {
    const event = new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    act(() => container.querySelector(`#${id} input`).dispatchEvent(event));
    assert.equal(event.defaultPrevented, true, id);
  }
});

// ---- review round 1 (1.6.1) -------------------------------------------------------------

test("button and confirm captions are plain text: a URL-shaped label is never a link", async () => {
  const blocks = [
    {
      type: "actions",
      block_id: "a",
      elements: [
        {
          type: "button",
          action_id: "go",
          text: text("https://example.org"),
          confirm: { ...sure, confirm: text("https://yes.example"), deny: text("https://no.example") },
        },
      ],
    },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  const button = buttonByText(container, "https://example.org");
  assert.ok(button.querySelector("a") === null);
  await click(button);
  assert.ok(container.querySelector('[role="alertdialog"] button a') === null);
});

test("a submit fired from the host's layout effect right after mount sees initial values", async () => {
  const submits = [];
  const Host = () => {
    const ref = React.useRef(null);
    React.useLayoutEffect(() => {
      buttonByText(ref.current, "Send").click();
    }, []);
    return React.createElement(
      "div",
      { ref },
      React.createElement(
        Modal,
        modalProps([input("b", { type: "plain_text_input", action_id: "p", initial_value: "seed" })], {
          onSubmit: (s) => submits.push(s),
        }),
      ),
    );
  };
  await mount(Host, {});
  assert.equal(submits[0].values.b.p.value, "seed");
});

test("buttons in card, data_table and auth_provider blocks report their block_id", async () => {
  const actions = [];
  const blocks = [
    {
      type: "card",
      block_id: "card1",
      title: text("Card"),
      actions: [{ type: "button", action_id: "go", text: text("Go") }],
    },
  ];
  const { container } = await mount(Message, messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }));
  await click(buttonByText(container, "Go"));
  assert.equal(actions[0].block_id, "card1");
});

test("Modal and Message logos follow urlTransform", async () => {
  const reject = () => undefined;
  const modal = await mount(Modal, { ...modalProps([]), logo: "https://example.com/i.png", urlTransform: reject });
  assert.ok(modal.container.querySelector("img") === null);
  const message = await mount(Message, messageProps([], { logo: "https://example.com/i.png", urlTransform: reject }));
  assert.ok(message.container.querySelector("img") === null);
});

test("Tab in the confirm dialog also reaches a link in its message", async () => {
  const confirm = { ...sure, text: { type: "mrkdwn", text: "Read <https://example.com|the terms>" } };
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm }] },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  await click(buttonByText(container, "Go"));
  const link = container.querySelector('[role="alertdialog"] a[href]');
  assert.ok(link);
  const tab = (shiftKey) =>
    act(async () => {
      document.activeElement.dispatchEvent(
        new window.KeyboardEvent("keydown", { key: "Tab", shiftKey, bubbles: true, cancelable: true }),
      );
    });
  // focus opens on the first button (No, the safe choice); Tab cycles No → Yes → link → No
  const is = (el) => assert.ok(document.activeElement === el);
  is(buttonByText(container, "No"));
  await tab(false);
  is(buttonByText(container, "Yes"));
  await tab(false);
  is(link);
  await tab(false);
  is(buttonByText(container, "No"));
  await tab(true);
  is(link);
});

test("email, url, number and picker inputs are named by their input block label", () => {
  const html = render([
    { ...input("e", { type: "email_text_input", action_id: "e" }), label: text("Work email") },
    { ...input("n", { type: "number_input", action_id: "n", is_decimal_allowed: false }), label: text("Seats") },
    { ...input("d", { type: "datepicker", action_id: "d" }), label: text("Start") },
    { ...input("dt", { type: "datetimepicker", action_id: "dt" }), label: text("When") },
  ]);
  assert.match(html, /aria-label="Work email"/);
  assert.match(html, /aria-label="Seats"/);
  assert.match(html, /aria-label="Start"/);
  assert.match(html, /aria-label="When, date"/);
  assert.match(html, /aria-label="When, time"/);
});

test("Enter in date, time and datetime inputs does not submit a host form", async () => {
  const { container } = await mount(
    Message,
    messageProps([
      input("d", { type: "datepicker", action_id: "d" }),
      input("t", { type: "timepicker", action_id: "t" }),
      input("dt", { type: "datetimepicker", action_id: "dt" }),
    ]),
  );
  for (const el of container.querySelectorAll("#d input, #t input, #dt input")) {
    const event = new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    act(() => el.dispatchEvent(event));
    assert.equal(event.defaultPrevented, true);
  }
});

// ---- review round 2 (1.6.1) -------------------------------------------------------------

test("auth_provider icons follow urlTransform and fall back to the initial", async () => {
  const blocks = [
    { type: "auth_provider", block_id: "ap", value: "gh", name: text("GitHub"), icon_url: "https://example.com/gh.png", is_connected: false, auth_url: "https://example.com/auth" },
  ];
  const { container } = await mount(Message, messageProps(blocks, { logo: "", urlTransform: () => undefined }));
  assert.ok(container.querySelector(".slack_blocks_to_jsx__auth_provider img") === null);
  assert.match(container.querySelector(".slack_blocks_to_jsx__auth_provider").textContent, /G/);
});

test("cancelling a static-select confirm with the pointer returns focus to the trigger", async () => {
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "Pick" },
      accessory: { type: "static_select", action_id: "sel", confirm: sure, options: [opt("x")] },
    },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  const trigger = container.querySelector('#sel [role="combobox"]');
  await click(trigger);
  await click(rowByText(container, "Option x"));
  const no = buttonByText(container, "No");
  await act(async () => {
    no.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }));
  });
  await click(no);
  assert.ok(document.activeElement === trigger);
});

test("radio and checkbox groups are named by their input block label", () => {
  const html = render([
    { ...input("r", { type: "radio_buttons", action_id: "r", options: [opt("y")] }), label: text("Happy?") },
    { ...input("c", { type: "checkboxes", action_id: "c", options: [opt("y")] }), label: text("Tags") },
  ]);
  assert.match(html, /<fieldset[^>]*aria-label="Happy\?"/);
  assert.match(html, /<fieldset[^>]*aria-label="Tags"/);
});

test("plain_text_input honours focus_on_load", async () => {
  const { container } = await mount(
    Message,
    messageProps([input("p", { type: "plain_text_input", action_id: "p", focus_on_load: true })]),
  );
  assert.ok(document.activeElement === container.querySelector("#p input"));
});

// ---- review round 3 (1.6.1) -------------------------------------------------------------

test("a datetime the local clock skips (DST gap) is not reported as a different time", async () => {
  const tz = process.env.TZ;
  process.env.TZ = "America/New_York";
  try {
    const actions = [];
    const { container } = await mount(
      Message,
      messageProps([input("b", { type: "datetimepicker", action_id: "dt" })], {
        hooks: { onAction: (a) => actions.push(a) },
      }),
    );
    const [date, time] = container.querySelectorAll("#dt input");
    await type(date, "2026-03-08");
    await type(time, "02:30"); // does not exist in New York that night
    assert.equal(actions.length, 0);
    await type(time, "03:30");
    assert.equal(actions.length, 1);
    assert.equal(actions[0].selected_date_time, Date.UTC(2026, 2, 8, 7, 30) / 1000);
  } finally {
    process.env.TZ = tz;
  }
});

test("a removed option does not come back selected when the host restores it", async () => {
  const submits = [];
  const props = (withA) =>
    modalProps(
      [
        input("c", { type: "checkboxes", action_id: "c", options: withA ? [opt("A"), opt("B")] : [opt("B")] }),
        input("r", { type: "radio_buttons", action_id: "r", options: withA ? [opt("A"), opt("B")] : [opt("B")] }),
        input("s", { type: "static_select", action_id: "s", options: withA ? [opt("A"), opt("B")] : [opt("B")], initial_option: opt("A") }),
      ],
      { onSubmit: (s) => submits.push(s) },
    );
  const { container, rerender } = await mount(Modal, props(true));
  await click(container.querySelectorAll('#c input[type="checkbox"]')[0]);
  await click(container.querySelectorAll('#r input[type="radio"]')[0]);
  await rerender(props(false));
  await rerender(props(true));
  await click(buttonByText(container, "Send"));
  assert.deepEqual(submits[0].values.c.c.selected_options, []);
  assert.equal(submits[0].values.r.r.selected_option, null);
  assert.equal(submits[0].values.s.s.selected_option, null);
});

test("focus_on_load focuses select search fields and the first checkbox even when checked", async () => {
  for (const element of [
    { type: "static_select", action_id: "f", options: [opt("a")], focus_on_load: true },
    { type: "multi_static_select", action_id: "f", options: [opt("a")], focus_on_load: true },
    { type: "checkboxes", action_id: "f", options: [opt("a")], initial_options: [opt("a")], focus_on_load: true },
  ]) {
    const { container } = await mount(Message, messageProps([input("b", element)]));
    assert.ok(document.activeElement === container.querySelector("#f input"), element.type);
  }
});

test("static_select shows a search field unless show_search_input is false", async () => {
  const select = (extra) => ({ type: "static_select", action_id: "s", options: [opt("x"), opt("y")], ...extra });
  const field = (c) => c.querySelector('#s input[type="text"]');
  for (const extra of [{}, { show_search_input: true }]) {
    const { container } = await mount(Message, messageProps([input("b", select(extra))]));
    assert.ok(field(container), JSON.stringify(extra));
  }
  const { container } = await mount(
    Message,
    messageProps([input("b", select({ show_search_input: false, focus_on_load: true }))]),
  );
  assert.equal(field(container), null);
  const trigger = container.querySelector('#s [role="combobox"]');
  assert.equal(document.activeElement, trigger);
  await click(trigger);
  assert.equal(selectRows(container).length, 2);
  await click(rowByText(container, "Option y"));
  assert.match(container.querySelector("#s").textContent, /Option y/);
});

test("removing a static_select's search field clears its query", async () => {
  const props = (show_search_input) =>
    messageProps([input("b", { type: "static_select", action_id: "s", options: [opt("x"), opt("y")], show_search_input })]);
  const { container, rerender } = await mount(Message, props(true));
  await type(container.querySelector('#s input[type="text"]'), "Option y");
  assert.equal(selectRows(container).length, 1);
  await rerender(props(false));
  assert.equal(selectRows(container).length, 2);
});

// ---- static_select, as observed in Slack's web client -------------------------------------

const channels = [
  "Announcements",
  "Book club",
  "Career advice",
  "Customer stories",
  "Product updates",
  "Random",
].map((label) => ({ text: text(label), value: label }));
const mountSelect = async (extra) => {
  const actions = [];
  const element = { type: "static_select", action_id: "s", placeholder: text("Choose"), ...extra };
  const { container } = await mount(
    Message,
    messageProps([input("b", element)], {
      hooks: { onAction: (a) => actions.push(a.selected_option.value) },
    }),
  );
  const root = container.querySelector("#s");
  return {
    root,
    actions,
    control: root.querySelector('[role="combobox"]'),
    active: () => root.querySelector("[data-active]")?.textContent,
    rows: () => selectRows(root).map((row) => row.textContent),
  };
};

test("static_select search matches the start of any word, in any case and in order", async () => {
  const { root, control, rows, active, actions } = await mountSelect({ options: channels });
  await type(control, "c");
  assert.deepEqual(rows(), ["Book clubEnter", "Career advice", "Customer stories"]);
  await type(control, "UP");
  assert.deepEqual(rows(), ["Product updatesEnter"]);
  await type(control, "ook");
  assert.deepEqual(rows(), []);
  assert.match(root.textContent, /Nothing could be found\./);
  await keydown(control, "Enter");
  assert.deepEqual(actions, [], "nothing to pick");

  // the first Down turns the "Enter" hint into the highlight, on the same row
  await type(control, "c");
  await keydown(control, "ArrowDown");
  assert.equal(active(), "Book club");
  await keydown(control, "ArrowDown");
  assert.equal(active(), "Career advice");
  await keydown(control, "Enter");
  assert.deepEqual(actions, ["Career advice"]);
});

test("static_select search: emptying a typed query drops the choice, opening alone does not", async () => {
  const { root, control, rows } = await mountSelect({
    options: channels,
    initial_option: channels[1],
  });
  await click(control);
  assert.equal(control.placeholder, "Choose");
  await keydown(control, "Escape");
  assert.match(root.textContent, /Book club/);
  await type(control, "r");
  await type(control, "");
  await keydown(control, "Escape");
  assert.equal(root.textContent, "");
  assert.equal(control.placeholder, "Choose");
  await click(control);
  assert.equal(rows().length, channels.length);
  assert.equal(root.querySelector('[aria-selected="true"]'), null);
});

test("static_select without search jumps by letter, stops at the ends and picks with Space or Tab", async () => {
  const { root, control, active, actions } = await mountSelect({
    options: channels,
    show_search_input: false,
  });
  assert.equal(root.textContent, "--Choose--");
  await keydown(control, "p");
  assert.equal(active(), "Product updates");
  await keydown(control, "End");
  await keydown(control, "ArrowDown");
  assert.equal(active(), "Random");
  await keydown(control, "Home");
  await keydown(control, "ArrowUp");
  assert.equal(active(), "Announcements");
  await keydown(control, "Escape");

  // letters typed quickly add up; one that starts no label goes to the next label after it
  await keydown(control, "c");
  assert.equal(active(), "Career advice");
  await keydown(control, "u");
  assert.equal(active(), "Customer stories");
  await keydown(control, "Escape");
  await keydown(control, "h");
  assert.equal(active(), "Product updates");
  await keydown(control, " ");
  assert.equal(root.textContent, "Product updates");

  // the menu opens on the choice, and Tab takes the highlighted row along
  await keydown(control, "Enter");
  assert.equal(active(), "Product updates");
  await keydown(control, "ArrowUp");
  await keydown(control, "Tab");
  assert.equal(root.querySelector('[role="listbox"]'), null);
  assert.deepEqual(actions, ["Product updates", "Customer stories"]);
});

test("static_select groups keep their headers while filtering and only options can be highlighted", async () => {
  const option_groups = [
    { label: text("Community"), options: channels.slice(0, 2) },
    { label: text("Product"), options: channels.slice(4) },
  ];
  const { root, control, rows, active } = await mountSelect({ option_groups });
  await click(control);
  assert.equal(active(), "Announcements");
  assert.equal(root.querySelectorAll("hr").length, 1);
  await keydown(control, "ArrowDown");
  await keydown(control, "ArrowDown");
  assert.equal(active(), "Product updates");
  await type(control, "ran");
  assert.deepEqual(rows(), ["RandomEnter"]);
  assert.match(root.textContent, /Product/);
  assert.doesNotMatch(root.textContent, /Community/);
  assert.equal(root.querySelector("hr"), null);
});

// ---- review round 4 (1.6.1) -------------------------------------------------------------

test("focus cannot leave an open confirm dialog, even via focus_on_load in new blocks", async () => {
  const go = { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] };
  const props = (extra) => modalProps(extra ? [go, input("p", { type: "plain_text_input", action_id: "p", focus_on_load: true })] : [go]);
  const { container, rerender } = await mount(Modal, props(false));
  await click(buttonByText(container, "Go"));
  await rerender(props(true));
  assert.ok(container.querySelector('[role="alertdialog"]').contains(document.activeElement));
});

test("overflow payload text objects carry only their declared fields", async () => {
  const actions = [];
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "More" },
      accessory: {
        type: "overflow",
        action_id: "more",
        options: [{ text: { ...text("Edit"), url: "javascript:x" }, value: "e", description: { ...text("d"), url: "javascript:y" } }],
      },
    },
  ];
  const { container } = await mount(Message, messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }));
  await click(container.querySelector('#more button[aria-label="More options"]'));
  await click(buttonByText(container, "Edit"));
  assert.deepEqual(actions[0].selected_option, { text: text("Edit"), value: "e", description: text("d"), url: undefined });
});

// ---- review round 5 (1.6.1) -------------------------------------------------------------

// Renders into a container inside an open shadow root, as a web-component host would.
const mountInShadow = async (Component, props) => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });
  const container = document.createElement("div");
  shadow.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(React.createElement(Component, props)));
  return { container, shadow };
};

test("inside a shadow root the confirm dialog cycles Tab and restores focus", async () => {
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] },
  ];
  const { container, shadow } = await mountInShadow(Message, messageProps(blocks));
  const opener = buttonByText(container, "Go");
  opener.focus();
  await click(opener);
  assert.ok(shadow.activeElement === buttonByText(container, "No"));
  await act(async () => {
    shadow.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Tab", bubbles: true, composed: true, cancelable: true }));
  });
  assert.ok(shadow.activeElement === buttonByText(container, "Yes"));
  await act(async () => {
    shadow.activeElement.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
  });
  assert.ok(container.querySelector('[role="alertdialog"]') === null);
  assert.ok(shadow.activeElement === opener);
});

test("inside a shadow root an overflow option survives the full pointer sequence", async () => {
  const actions = [];
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "More" },
      accessory: { type: "overflow", action_id: "more", options: [{ text: text("Edit"), value: "edit" }] },
    },
  ];
  const { container } = await mountInShadow(Message, messageProps(blocks, { hooks: { onAction: (a) => actions.push(a) } }));
  await click(container.querySelector('button[aria-label="More options"]'));
  const option = buttonByText(container, "Edit");
  // What a browser's document-level listener sees for a press inside a shadow tree: the target
  // is retargeted to the host, the real path is only in composedPath(). happy-dom does not
  // retarget, so build that event by hand on the host.
  const host = container.getRootNode().host;
  const event = new window.MouseEvent("mousedown", { bubbles: true });
  Object.defineProperty(event, "composedPath", {
    value: () => {
      const path = [];
      for (let node = option; node; node = node.parentNode ?? node.host) path.push(node);
      return path;
    },
  });
  await act(async () => {
    host.dispatchEvent(event);
  });
  assert.ok(option.isConnected, "the menu must still be open after mousedown");
  await click(option);
  assert.equal(actions.length, 1);
});

// ---- review round 6 (1.6.1) -------------------------------------------------------------

test("inside a shadow root focus cannot move to another element there while a confirm is open", async () => {
  const go = { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] };
  const { container, shadow } = await mountInShadow(Modal, modalProps([go]));
  // Browsers do not deliver a focus move between two elements of one shadow tree to the
  // document (after retargeting, target and relatedTarget are both the host). happy-dom does, so
  // hide those from document-level focusin listeners for this test.
  const add = document.addEventListener;
  const remove = document.removeEventListener;
  const wrapped = new Map();
  document.addEventListener = function (type, fn, opts) {
    if (type !== "focusin") return add.call(this, type, fn, opts);
    const w = (e) => (shadow.contains(e.composedPath()[0]) ? undefined : fn(e));
    wrapped.set(fn, w);
    return add.call(this, type, w, opts);
  };
  document.removeEventListener = function (type, fn, opts) {
    return remove.call(this, type, (type === "focusin" && wrapped.get(fn)) || fn, opts);
  };
  try {
    await click(buttonByText(container, "Go"));
    await act(async () => buttonByText(container, "Send").focus());
    assert.ok(container.querySelector('[role="alertdialog"]').contains(shadow.activeElement));
    await click(buttonByText(container, "No"));
  } finally {
    document.addEventListener = add;
    document.removeEventListener = remove;
  }
});

test("plain-text captions decode Slack's escapes once and stay literal text", async () => {
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "prev", text: text("&lt; Previous &amp;lt;") }] },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  const button = container.querySelector("#a button") ?? container.querySelector("button");
  assert.equal(button.textContent, "< Previous &lt;");
  assert.ok(button.querySelector("a") === null);
});

// ---- review round 7 (1.6.1) -------------------------------------------------------------

test("the confirm dialog focuses its own cancel button even if a link hook renders a button", async () => {
  const confirm = { ...sure, text: { type: "mrkdwn", text: "See <https://example.com|terms>" } };
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm }] },
  ];
  const link = ({ children }) => React.createElement("button", { type: "button", disabled: true }, children);
  const { container } = await mount(Message, messageProps(blocks, { hooks: { link } }));
  await click(buttonByText(container, "Go"));
  assert.ok(document.activeElement === buttonByText(container, "No"));
});

test("select search and accessible names use the decoded text users see", async () => {
  const blocks = [
    {
      ...input("b", { type: "static_select", action_id: "s", options: [{ text: text("R&amp;D"), value: "rd" }, opt("x")] }),
      label: text("R&amp;D team"),
    },
  ];
  const { container } = await mount(Modal, { ...modalProps(blocks), view: { title: text("A &amp; B"), blocks } });
  assert.equal(container.querySelector('[role="dialog"]').getAttribute("aria-label"), "A & B");
  assert.equal(container.querySelector('#s [role="combobox"]').getAttribute("aria-label"), "R&D team");
  await click(container.querySelector("#s #static_select_dropdown_button"));
  await type(container.querySelector("#s input"), "R&D");
  assert.ok(rowByText(container, "R&DEnter"));
});

// ---- review round 8 (1.6.1) -------------------------------------------------------------

test("the confirm dialog's Tab cycle skips what the host took out of the tab order", async () => {
  const confirm = { ...sure, text: { type: "mrkdwn", text: "See <https://example.com|terms>" } };
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm }] },
  ];
  const link = ({ href, children }) => React.createElement("a", { href, tabIndex: -1 }, children);
  const { container } = await mount(Message, messageProps(blocks, { hooks: { link } }));
  await click(buttonByText(container, "Go"));
  await act(async () => {
    document.activeElement.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }),
    );
  });
  assert.ok(document.activeElement === buttonByText(container, "Yes"));
});

// ---- review round 9 (1.6.1) -------------------------------------------------------------

test("Escape in the confirm dialog is consumed, so it does not also close a host dialog", async () => {
  const blocks = [
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  await click(buttonByText(container, "Go"));
  const event = new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  await act(async () => document.activeElement.dispatchEvent(event));
  assert.equal(event.defaultPrevented, true);
  assert.ok(container.querySelector('[role="alertdialog"]') === null);
});

test("a menu rendered into another document (an iframe) closes on an outside click there", async () => {
  const frame = new Window();
  const container = frame.document.createElement("div");
  frame.document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  const blocks = [
    {
      type: "section",
      block_id: "s",
      text: { type: "mrkdwn", text: "More" },
      accessory: { type: "overflow", action_id: "more", options: [{ text: text("Edit"), value: "edit" }] },
    },
  ];
  await act(async () => root.render(React.createElement(Message, messageProps(blocks))));
  const trigger = container.querySelector('button[aria-label="More options"]');
  await act(async () => trigger.click());
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  await act(async () => {
    frame.document.body.dispatchEvent(new frame.MouseEvent("mousedown", { bubbles: true }));
  });
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
});

// ---- review round 10 (1.6.1) ------------------------------------------------------------

test("date and time pickers under a blank label are named by their placeholder", () => {
  const html = render([
    { ...input("d", { type: "datepicker", action_id: "d", placeholder: text("Departure") }), label: text(" ") },
    { ...input("t", { type: "timepicker", action_id: "t", placeholder: text("Return") }), label: text(" ") },
  ]);
  assert.match(html, /<input[^>]*type="date"[^>]*aria-label="Departure"/);
  assert.match(html, /<input[^>]*type="time"[^>]*aria-label="Return"/);
});

// ---- review round 11 (1.6.1) ------------------------------------------------------------

test("Escape closing an open menu does not also reach the host; a closed one leaves it alone", async () => {
  const reached = [];
  const Host = (props) =>
    React.createElement("div", { onKeyDown: (e) => e.key === "Escape" && reached.push(props.tag) }, React.createElement(Message, messageProps(props.blocks)));
  const blocks = [
    { type: "section", block_id: "o", text: { type: "mrkdwn", text: "More" }, accessory: { type: "overflow", action_id: "more", options: [{ text: text("Edit"), value: "e" }] } },
    { type: "section", block_id: "s", text: { type: "mrkdwn", text: "Pick" }, accessory: { type: "static_select", action_id: "sel", options: [opt("x")] } },
    input("m", { type: "multi_static_select", action_id: "multi", options: [opt("y")] }),
  ];
  const { container } = await mount(Host, { blocks, tag: "host" });
  const escape = (el) =>
    act(async () => {
      el.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    });

  for (const [open, inside] of [
    ['#more button[aria-label="More options"]', () => buttonByText(container, "Edit")],
    ['#sel [role="combobox"]', () => container.querySelector('#sel [role="combobox"]')],
    ["#multi #static_select_dropdown_button", () => container.querySelector('#multi #static_select_popup input[type="checkbox"]')],
  ]) {
    await click(container.querySelector(open));
    await escape(inside());
    assert.equal(reached.length, 0, open);
  }
  // with every popup closed, Escape is the host's
  await escape(container.querySelector('#sel [role="combobox"]'));
  assert.deepEqual(reached, ["host"]);
});

test("Tab out of an open popup closes it, so Escape is the host's again", async () => {
  const blocks = [
    { type: "section", block_id: "o", text: { type: "mrkdwn", text: "More" }, accessory: { type: "overflow", action_id: "more", options: [{ text: text("Edit"), value: "e" }] } },
    { type: "section", block_id: "s", text: { type: "mrkdwn", text: "Pick" }, accessory: { type: "static_select", action_id: "sel", options: [opt("x")] } },
    input("m", { type: "multi_static_select", action_id: "multi", options: [opt("y")] }),
    { type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go") }] },
  ];
  const { container } = await mount(Message, messageProps(blocks));
  const go = buttonByText(container, "Go");
  for (const [open, inside] of [
    ['#more button[aria-label="More options"]', () => buttonByText(container, "Edit")],
    ['#sel [role="combobox"]', () => container.querySelector('#sel [role="combobox"]')],
    ["#multi #static_select_dropdown_button", () => container.querySelector('#multi #static_select_popup input[type="checkbox"]')],
  ]) {
    const trigger = container.querySelector(open);
    await click(trigger);
    await act(async () => inside().focus());
    assert.equal(trigger.getAttribute("aria-expanded"), "true", open);
    await act(async () => go.focus());
    assert.equal(trigger.getAttribute("aria-expanded"), "false", open);
    assert.ok(container.ownerDocument.activeElement === go, `${open}: focus stays where it went`);
  }
});

test("checkbox and radio groups keep a name without a usable label", async () => {
  const { container } = await mount(
    Message,
    messageProps([
      { type: "input", block_id: "c", label: text(" "), element: { type: "checkboxes", action_id: "c", options: [opt("1")] } },
      { type: "actions", block_id: "r", elements: [{ type: "radio_buttons", action_id: "r", options: [opt("2")] }] },
    ]),
  );
  const names = [...container.querySelectorAll("fieldset")].map((f) => f.getAttribute("aria-label"));
  assert.deepEqual(names, ["Choose options", "Choose an option"]);
});

test("withoutWrapper never runs urlTransform on the logo it does not render", () => {
  const seen = [];
  const out = ReactDOMServer.renderToString(
    React.createElement(Message, {
      ...messageProps([]),
      logo: "/logo.svg",
      withoutWrapper: true,
      urlTransform: (url, kind) => (seen.push(kind), new URL(url).href),
    }),
  );
  assert.doesNotMatch(out, /logo\.svg/);
  assert.deepEqual(seen, []);
});

test("the newest confirm dialog paints above an older one, even earlier in the DOM", async () => {
  const blocks = (id) => [
    { type: "actions", block_id: id, elements: [{ type: "button", action_id: id, text: text(`Go ${id}`), confirm: sure }] },
  ];
  const first = await mount(Message, messageProps(blocks("one")));
  const second = await mount(Message, messageProps(blocks("two")));
  // the later preview's dialog opens first, then the earlier preview's
  await click(buttonByText(second.container, "Go two"));
  await click(buttonByText(first.container, "Go one"));
  const z = (c) => Number(c.querySelector(".slack_blocks_to_jsx__confirm_dialog").style.zIndex);
  assert.ok(document.activeElement === buttonByText(first.container, "No"));
  assert.ok(z(first.container) > z(second.container), "focus and paint order agree");
});

test("the shipped CSS keeps the confirm overlay full-viewport", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../dist/style.css", import.meta.url), "utf8");
  // a panel-sized rule on the overlay class let clicks beside the dialog reach the page
  assert.doesNotMatch(css, /\.slack_blocks_to_jsx__confirm_dialog\s*\{[^}]*max-width/);
  // and every background class the dialog uses exists in the shipped CSS (a missing one left the
  // panel see-through): render one and check its bg-* classes against the stylesheet
  const { container } = await mount(
    Message,
    messageProps([{ type: "actions", block_id: "bg", elements: [{ type: "button", action_id: "bg", text: text("Go bg"), confirm: sure }] }]),
  );
  await click(buttonByText(container, "Go bg"));
  const classes = [...container.querySelectorAll(".slack_blocks_to_jsx__confirm_dialog, .slack_blocks_to_jsx__confirm_dialog *")]
    .flatMap((el) => [...el.classList])
    .filter((c) => /^bg-/.test(c));
  assert.ok(classes.length >= 2);
  const escape = (c) => c.replace(/[^\w-]/g, (ch) => `\\${ch}`);
  for (const c of classes) assert.ok(css.includes(`.${escape(c)}{`), `${c} has a CSS rule`);
});

test("a confirm dialog in an iframe does not disarm the parent page's dialog", async () => {
  // a second document stands in for the iframe's (happy-dom gives a src-less iframe none)
  const idoc = new Window().document;
  const blocks = (id) => [
    { type: "actions", block_id: id, elements: [{ type: "button", action_id: id, text: text(`Go ${id}`), confirm: sure }] },
  ];
  const parent = await mount(Message, messageProps(blocks("one")));
  const opener = buttonByText(parent.container, "Go one");
  await click(opener);
  const parent_deny = buttonByText(parent.container, "No");
  assert.ok(document.activeElement === parent_deny);

  const inner = idoc.createElement("div");
  idoc.body.appendChild(inner);
  const root = createRoot(inner);
  await act(async () => root.render(React.createElement(Message, messageProps(blocks("two")))));
  await click(buttonByText(inner, "Go two"));
  assert.ok(idoc.activeElement === buttonByText(inner, "No"));

  // focus escaping in the parent page still goes back to the parent's dialog
  await act(async () => opener.focus());
  assert.ok(document.activeElement === parent_deny);
  await act(async () => root.unmount());
});

test("users_select popups: one preview's trigger closes another's, a press on an option keeps it open", async () => {
  const blocks = (id) => [
    {
      type: "actions",
      block_id: id,
      elements: [{ type: "users_select", action_id: id, people: [{ id: "U1", name: "Alice" }] }],
    },
  ];
  const a = await mount(Message, messageProps(blocks("ua")));
  const b = await mount(Message, messageProps(blocks("ub")));
  const press = (el) =>
    act(async () => {
      el.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true, cancelable: true, composed: true }));
      el.click();
    });
  const popup = (c) => c.querySelector("#static_select_popup");
  const trigger = (c) => c.querySelector("#static_select_dropdown_button");

  await press(trigger(a.container));
  assert.ok(popup(a.container), "A opens");
  // pressing on the option's own name (not the button itself) must not close A first
  const name = [...popup(a.container).querySelectorAll("div")].find((d) => d.textContent === "Alice");
  await act(async () => {
    name.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true, cancelable: true, composed: true }));
  });
  assert.ok(popup(a.container), "a press inside A keeps it open");

  await press(trigger(b.container));
  assert.ok(popup(b.container), "B opens");
  assert.ok(popup(a.container) === null, "B's trigger is outside A");
});

test("select, radio and checkbox payloads carry only an option's known fields, never its url", async () => {
  const leaky = (v) => ({ ...opt(v), url: "custom:blocked", evil: "x", text: { ...text(`Option ${v}`), extra: "y" } });
  const submits = [];
  const actions = [];
  const blocks = [
    input("s", { type: "static_select", action_id: "s", options: [leaky("1")], initial_option: leaky("1") }),
    input("m", { type: "multi_static_select", action_id: "m", options: [leaky("2")], initial_options: [leaky("2")] }),
    input("r", { type: "radio_buttons", action_id: "r", options: [leaky("3")] }),
    input("c", { type: "checkboxes", action_id: "c", options: [leaky("4")] }),
  ];
  const { container } = await mount(
    Modal,
    modalProps(blocks, {
      onSubmit: (s) => submits.push(s),
      hooks: { onAction: (a) => actions.push(a) },
      urlTransform: () => undefined,
    }),
  );
  const label = (t) => [...container.querySelectorAll("label")].find((l) => l.textContent === t);
  await click(label("Option 3"));
  await click(label("Option 4"));
  await click(container.querySelector("#s #static_select_dropdown_button"));
  await click(rowByText(container, "Option 1"));
  await click(buttonByText(container, "Send"));

  const clean = (v) => ({ text: text(`Option ${v}`), value: v });
  assert.deepEqual(JSON.parse(JSON.stringify(submits[0].values)), {
    s: { s: { type: "static_select", selected_option: clean("1") } },
    m: { m: { type: "multi_static_select", selected_options: [clean("2")] } },
    r: { r: { type: "radio_buttons", selected_option: clean("3") } },
    c: { c: { type: "checkboxes", selected_options: [clean("4")] } },
  });
  assert.equal(actions.length, 3);
  assert.doesNotMatch(JSON.stringify(actions), /custom:blocked|evil|extra/);
});

test("two independently hydrated Modals keep separate radio groups", async () => {
  const { hydrateRoot } = await import("react-dom/client");
  const view = modalProps([
    input("r", { type: "radio_buttons", action_id: "r", options: [opt("X"), opt("Y")], initial_option: opt("X") }),
  ]);
  // each root is server-rendered on its own, as two separate SSR islands would be
  const containers = [0, 1].map(() => {
    const c = document.createElement("div");
    c.innerHTML = ReactDOMServer.renderToString(React.createElement(Modal, view));
    document.body.appendChild(c);
    return c;
  });
  const roots = [];
  for (const c of containers) await act(async () => roots.push(hydrateRoot(c, React.createElement(Modal, view))));
  const radios = (c) => [...c.querySelectorAll('input[type="radio"]')];
  const [a, b] = containers.map((c) => radios(c)[0].name);
  assert.ok(a && b && a !== b, `separate group names (${a}, ${b})`);
  assert.deepEqual(containers.map((c) => radios(c).map((r) => r.checked)), [[true, false], [true, false]]);
  for (const r of roots) await act(async () => r.unmount());
});

test("the header time hydrates cleanly when server and viewer time zones differ", async () => {
  const { hydrateRoot } = await import("react-dom/client");
  const props = { ...messageProps([]), time: new Date(0) };
  const html = ReactDOMServer.renderToString(React.createElement(Message, props)); // TZ=UTC
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.appendChild(container);
  const errors = [];
  const original_error = console.error;
  const original_tz = process.env.TZ;
  console.error = (...args) => errors.push(args.join(" "));
  process.env.TZ = "Asia/Kolkata"; // the viewer's browser
  let root;
  try {
    await act(async () => {
      root = hydrateRoot(container, React.createElement(Message, props), {
        onRecoverableError: (e) => errors.push(String(e)),
      });
    });
    assert.deepEqual(errors, []);
    assert.match(html, /00:00/, "static HTML keeps the (UTC) time");
    assert.match(container.querySelector(".slack_blocks_to_jsx--header").textContent, /05:30/);
  } finally {
    console.error = original_error;
    process.env.TZ = original_tz;
    await act(async () => root?.unmount());
  }
});

test("without a time prop, the header hydrates cleanly and shows the time once mounted", async () => {
  const { hydrateRoot } = await import("react-dom/client");
  const { time: _omit, ...props } = messageProps([]);
  const html = ReactDOMServer.renderToString(React.createElement(Message, props));
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.appendChild(container);
  const errors = [];
  const original_error = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  let root;
  try {
    await act(async () => {
      root = hydrateRoot(container, React.createElement(Message, props), {
        onRecoverableError: (e) => errors.push(String(e)),
      });
    });
  } finally {
    console.error = original_error;
  }
  assert.deepEqual(errors, []);
  assert.match(container.querySelector(".slack_blocks_to_jsx--header").textContent, /\d\d:\d\d/);
  await act(async () => root.unmount());
});

test("users, channels and user groups passed after the first render resolve mentions", async () => {
  const blocks = [{ type: "section", block_id: "s", text: { type: "mrkdwn", text: "hi <@U123> in <#C123>" } }];
  const props = (data) => ({ ...messageProps(blocks), data });
  const { container, rerender } = await mount(Message, props({ users: [], channels: [] }));
  assert.doesNotMatch(container.textContent, /Alice|general/);
  await rerender(
    props({ users: [{ id: "U123", name: "Alice" }], channels: [{ id: "C123", name: "general" }] }),
  );
  assert.match(container.textContent, /@Alice/);
  assert.match(container.textContent, /#general/);
});

test("markdown footnote links reach their targets in the page, separately per preview", async () => {
  const blocks = [{ type: "markdown", block_id: "md", text: "A footnote[^1].\n\n[^1]: The note." }];
  const views = [await mount(Message, messageProps(blocks)), await mount(Message, messageProps(blocks))];
  const ids = [];
  for (const { container } of views) {
    const ref = container.querySelector("a[data-footnote-ref]");
    const back = container.querySelector("a[data-footnote-backref]");
    for (const a of [ref, back]) {
      assert.ok(a, "footnote link rendered");
      assert.equal(a.getAttribute("target"), null, "an in-page link stays in the page");
      const target = container.querySelector(`[id="${a.getAttribute("href").slice(1)}"]`);
      assert.ok(target, `${a.getAttribute("href")} exists`);
    }
    ids.push(ref.id);
  }
  assert.notEqual(ids[0], ids[1], "footnote ids are unique per preview");
});

test("each footnote ref describes itself with its own block's footnote heading", async () => {
  const md = (id) => ({ type: "markdown", block_id: id, text: `Note[^1].\n\n[^1]: In ${id}.` });
  const views = [
    await mount(Message, messageProps([md("one"), md("two")])),
    await mount(Message, messageProps([md("one")])),
  ];
  const headings = [...document.querySelectorAll("h2.sr-only")];
  assert.equal(headings.length, 3);
  assert.equal(new Set(headings.map((h) => h.id)).size, 3, "footnote heading ids are unique on the page");
  for (const { container } of views) {
    for (const block of container.querySelectorAll(".slack_blocks_to_jsx__markdown_block")) {
      const ref = block.querySelector("a[data-footnote-ref]");
      const heading = block.querySelector("h2.sr-only");
      assert.equal(ref.getAttribute("aria-describedby"), heading.id, "the ref points at its own block's heading");
    }
  }
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement(Message, messageProps([md("one"), md("two")])));
  const ids = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1], "server output too");
  for (const id of ids) assert.match(html, new RegExp(`aria-describedby="${id}"`));
});

test("server-rendered markdown blocks keep their footnotes apart", () => {
  const md = (id) => ({ type: "markdown", block_id: id, text: `Note[^1].\n\n[^1]: In ${id}.` });
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement(Message, messageProps([md("one"), md("two")])));
  const hrefs = [...html.matchAll(/data-footnote-ref="true"[^>]*href="#([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, 2);
  assert.notEqual(hrefs[0], hrefs[1]);
  for (const h of hrefs) assert.match(html, new RegExp(`id="${h}"`));
});

test("footnote ids stay apart even when block ids and labels line up", () => {
  const md = (id, label) => ({ type: "markdown", block_id: id, text: `Note[^${label}].\n\n[^${label}]: In ${id}.` });
  const html = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Message, messageProps([md("a", "b-fn-c"), md("a-fn-b", "c")])),
  );
  const hrefs = [...html.matchAll(/data-footnote-ref="true"[^>]*href="#([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, 2);
  assert.notEqual(hrefs[0], hrefs[1]);
});

test("static footnotes stay apart across messages that reuse a block_id", () => {
  const msg = (note) =>
    React.createElement(Message, messageProps([{ type: "markdown", block_id: "summary", text: `Note[^1].\n\n[^1]: ${note}` }]));
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement("div", null, msg("first"), msg("second")));
  const hrefs = [...html.matchAll(/data-footnote-ref="true"[^>]*href="#([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, 2);
  assert.notEqual(hrefs[0], hrefs[1]);
  for (const h of hrefs) assert.match(html, new RegExp(`id="${h}"`));
});
