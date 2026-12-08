// React 17 has no useId, so radio group names fall back to an id assigned after mount. That
// fallback must render the same markup on the server and in the hydrating client (no global
// counter in the markup), and still keep two mounted views apart once hydrated. Simulated on the
// installed React by removing `useId` before the library loads; node --test runs this file in its
// own process. Run against the built dist/ (CI builds first).

import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Window } from "happy-dom";

const require = createRequire(import.meta.url);
delete require("react").useId;

const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = (await import("react")).default;
const { act } = await import("react");
const ReactDOMServer = (await import("react-dom/server")).default;
const { hydrateRoot } = await import("react-dom/client");
const { Message } = await import("../dist/index.mjs");

const text = (t) => ({ type: "plain_text", text: t });
const opt = (value) => ({ text: text(`Option ${value}`), value });

// two views of the same blocks, no block_id: nothing in the payload tells them apart
const App = () =>
  React.createElement(
    "div",
    null,
    [0, 1].map((i) =>
      React.createElement(Message, {
        key: i,
        logo: "logo.png",
        name: "Tester",
        theme: "light",
        time: new Date(0),
        blocks: [
          {
            type: "input",
            label: text("Mood"),
            element: { type: "radio_buttons", action_id: "mood", options: [opt("1"), opt("2")] },
          },
        ],
      }),
    ),
  );

test("without useId, radio markup is SSR-deterministic, hydrates cleanly and stays per-view", async () => {
  assert.equal(React.useId, undefined);
  const html = ReactDOMServer.renderToString(React.createElement(App));
  assert.equal(ReactDOMServer.renderToString(React.createElement(App)), html);

  const errors = [];
  const original_error = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.appendChild(container);
  try {
    await act(async () => {
      hydrateRoot(container, React.createElement(App), {
        onRecoverableError: (e) => errors.push(String(e)),
      });
    });
  } finally {
    console.error = original_error;
  }
  assert.deepEqual(errors, []);

  const views = [...container.querySelectorAll(".slack_blocks_to_jsx__radio_buttons_element")];
  const names = views.map((v) => [...v.querySelectorAll("input")].map((i) => i.name));
  assert.ok(
    names.every(([a, b]) => a && a === b),
    "each view's radios share one group name",
  );
  assert.notEqual(names[0][0], names[1][0]);
  assert.match(names[0][0], /^sbtj-/, "the React 17 fallback, not useId");

  const label = (view, t) => [...view.querySelectorAll("label")].find((l) => l.textContent === t);
  await act(async () => label(views[0], "Option 1").click());
  await act(async () => label(views[1], "Option 2").click());
  const checked = views.map((v) => [...v.querySelectorAll("input")].map((i) => i.checked));
  assert.deepEqual(checked, [
    [true, false],
    [false, true],
  ]);
});
