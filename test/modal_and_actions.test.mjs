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
    ...select.querySelectorAll("#static_select_popup p, #static_select_popup div"),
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

test("without onAction a url button opens only URLs that pass urlTransform", async () => {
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
  assert.deepEqual(opened, [["https://example.com", "_blank"]]);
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
  const checked = (c) =>
    [...c.querySelectorAll("#r input")].filter((i) => i.checked).map((i) => i.id);
  const { container, rerender } = await mount(Message, messageProps(blocks("1")));

  await click(container.querySelectorAll("#r input")[1]);
  assert.deepEqual(checked(container), ["radio-r-value-2-1"]);

  // an unrelated rerender keeps the user's pick
  await rerender(messageProps(blocks("1")));
  assert.deepEqual(checked(container), ["radio-r-value-2-1"]);

  await rerender(messageProps(blocks("3")));
  assert.deepEqual(checked(container), ["radio-r-value-3-2"]);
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
