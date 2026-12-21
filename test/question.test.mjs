// The `question` block asks one or more multiple-choice questions and submits every answer at
// once. Expected payloads follow https://docs.slack.dev/reference/block-kit/blocks/question-block.
// Run against the built dist/ (CI builds first).

import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import ReactDOMServer from "react-dom/server";
import { Window } from "happy-dom";
import { Message } from "../dist/index.mjs";

const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Imported after the DOM globals exist: react-dom decides at load time whether the browser
// supports `input` events, and without a DOM it never fires onChange for typing.
const { createRoot } = await import("react-dom/client");

const ENV = "Where should I deploy?";
const CHECKS = "Which checks should I run?";

const open = {
  type: "question",
  block_id: "deploy_questions",
  questions: [
    {
      question: ENV,
      header: "Environment",
      options: [
        { label: "Staging", description: "Let QA review", preview: "deploy --env staging" },
        { label: "Production" },
      ],
    },
    {
      question: CHECKS,
      header: "Checks",
      multi_select: true,
      options: [{ label: "Unit" }, { label: "Smoke" }, { label: "A11y" }],
    },
  ],
};

const element = (block, props = {}) =>
  React.createElement(Message, {
    logo: "logo.png",
    name: "Tester",
    theme: "light",
    blocks: [block],
    ...props,
  });
const render = (block, props) => ReactDOMServer.renderToStaticMarkup(element(block, props));

const roots = [];
afterEach(async () => {
  await act(async () => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});

const mount = async (block) => {
  const actions = [];
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  roots.push(root);
  const show = (next) =>
    act(async () => root.render(element(next, { hooks: { onAction: (a) => actions.push(a) } })));
  await show(block);
  const click = (node) => act(async () => node.click());
  const pick = (label) =>
    click(
      [...container.querySelectorAll("label")]
        .find((l) => l.textContent.startsWith(label))
        .querySelector("input"),
    );
  const submit = async () => {
    await click(container.querySelector("#ask_user_question_submit"));
    return actions.at(-1);
  };
  return { container, show, pick, submit };
};

const type = (field, value) =>
  act(async () => {
    const proto = Object.getPrototypeOf(field);
    Object.getOwnPropertyDescriptor(proto, "value").set.call(field, value);
    field.dispatchEvent(new window.Event("input", { bubbles: true }));
  });

test("open: shows every question, its options, an Other option and Submit", () => {
  const out = render(open);
  assert.match(out, /id="deploy_questions"/);
  for (const text of ["Environment", ENV, "Let QA review", "Production", "Checks", CHECKS, "A11y"])
    assert.ok(out.includes(text), text);
  assert.equal(out.match(/type="radio"/g).length, 3);
  assert.equal(out.match(/type="checkbox"/g).length, 4);
  assert.equal(out.match(/>Other</g).length, 2);
  assert.match(out, /<button[^>]*id="ask_user_question_submit"/);
  assert.doesNotMatch(out, /deploy --env staging/);
});

test("submit reports Slack's payload: a label, joined labels in option order", async () => {
  const { pick, submit } = await mount(open);
  await pick("Staging");
  await pick("A11y");
  await pick("Unit");
  assert.deepEqual(await submit(), {
    type: "button",
    block_id: "deploy_questions",
    action_id: "ask_user_question_submit",
    value: JSON.stringify({ [ENV]: "Staging", [CHECKS]: "Unit, A11y" }),
  });
});

test("skipped questions submit an empty string, typed answers get the Other prefix", async () => {
  const { container, pick, submit } = await mount(open);
  await pick("Production");
  await pick("Other");
  await type(container.querySelector('input[type="text"]'), "  Canary ");
  assert.deepEqual(JSON.parse((await submit()).value), { [ENV]: "Other: Canary", [CHECKS]: "" });
});

test("a preview shows only while its option is selected", async () => {
  const { container, pick } = await mount(open);
  await pick("Staging");
  assert.match(container.innerHTML, /deploy --env staging/);
  await pick("Production");
  assert.doesNotMatch(container.innerHTML, /deploy --env staging/);
});

test("new questions from the host clear the picks", async () => {
  const { container, show, pick } = await mount(open);
  await pick("Staging");
  await show({ ...open, questions: open.questions.slice(0, 1).map((q) => ({ ...q, header: "Env" })) });
  assert.equal(container.querySelectorAll("input:checked").length, 0);
});

test("submitted: read-only answers, skipped questions and who answered", () => {
  const out = render(
    {
      ...open,
      submitted: true,
      answered_by: "U1",
      answers: [
        { question: ENV, answer: "Staging &amp; canary" },
        { question: CHECKS, answer: "" },
      ],
      fallback: [{ type: "section", text: { type: "mrkdwn", text: "fallback text" } }],
    },
    { data: { users: [{ id: "U1", name: "Jane" }] } },
  );
  assert.doesNotMatch(out, /<input|<button/);
  assert.match(out, /Staging &amp; canary/);
  assert.doesNotMatch(out, /&amp;amp;/);
  assert.match(out, /Skipped/);
  assert.match(out, /@Jane/);
  assert.doesNotMatch(out, /fallback text|Production/);
});
