// React 17 has no useId, so radio group names fall back to an id assigned after mount. That
// fallback must render the same markup on the server and in the hydrating client (no global
// counter in the markup), also when roots hydrate one after another or after a client-only
// mount, and still keep mounted views apart once hydrated.
//
// SIMULATED: this runs on the installed React 18 with `useId` removed before the library loads,
// which exercises the library's fallback path. It is not a run against an actual React 17.
// node --test runs this file in its own process. Run against the built dist/ (CI builds first).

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
const { createRoot, hydrateRoot } = await import("react-dom/client");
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

// One server-rendered Message per root; each test uses fresh containers.
const View = () =>
  React.createElement(Message, {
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
  });

// Rendered before any client code runs. React dev warns about a hydration mismatch only once per
// process, so every later server render is also compared with this: the markup must never depend
// on what mounted or hydrated before it.
const pristine_html = ReactDOMServer.renderToString(React.createElement(View));

const serverContainer = () => {
  const container = document.createElement("div");
  const html = ReactDOMServer.renderToString(React.createElement(View));
  assert.equal(html, pristine_html);
  container.innerHTML = html;
  document.body.appendChild(container);
  return container;
};

// Hydrates each container in its own act(), so the previous root's effects have run, and
// returns every hydration error/warning.
const hydrateEach = async (containers) => {
  const errors = [];
  const original_error = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  try {
    for (const container of containers) {
      await act(async () => {
        hydrateRoot(container, React.createElement(View), {
          onRecoverableError: (e) => errors.push(String(e)),
        });
      });
    }
  } finally {
    console.error = original_error;
  }
  return errors;
};

const groupNames = (container) => [...container.querySelectorAll("input")].map((i) => i.name);

const assertSeparateWorkingGroups = async (containers) => {
  const names = containers.map(groupNames);
  for (const [a, b] of names) assert.ok(a && a === b, "each view's radios share one group name");
  assert.equal(new Set(names.map(([a]) => a)).size, containers.length);

  const label = (c, t) => [...c.querySelectorAll("label")].find((l) => l.textContent === t);
  for (const [i, c] of containers.entries()) {
    await act(async () => label(c, `Option ${(i % 2) + 1}`).click());
  }
  assert.deepEqual(
    containers.map((c) => [...c.querySelectorAll("input")].map((i) => i.checked)),
    containers.map((_, i) => (i % 2 ? [false, true] : [true, false])),
  );
};

test("without useId, a root hydrating after another root has mounted still matches its markup", async () => {
  // both pre-rendered before any client code runs, hydrated one after the other
  const first = serverContainer();
  const second = serverContainer();
  assert.deepEqual(await hydrateEach([first, second]), []);
  await assertSeparateWorkingGroups([first, second]);
});

test("without useId, hydration after a client-only mount still matches its markup", async () => {
  const client = document.createElement("div");
  document.body.appendChild(client);
  await act(async () => createRoot(client).render(React.createElement(View)));

  const server = serverContainer();
  assert.deepEqual(await hydrateEach([server]), []);
  await assertSeparateWorkingGroups([client, server]);
});

test("without useId, the confirm dialog is already named when it takes focus", async () => {
  const sure = { title: text("Sure?"), text: text("Really"), confirm: text("Yes"), deny: text("No") };
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () =>
    root.render(
      React.createElement(Message, {
        logo: "logo.png",
        name: "Tester",
        theme: "light",
        blocks: [{ type: "actions", block_id: "a", elements: [{ type: "button", action_id: "go", text: text("Go"), confirm: sure }] }],
      }),
    ),
  );
  let named = null;
  document.addEventListener("focusin", function first(e) {
    document.removeEventListener("focusin", first);
    const dialog = container.querySelector('[role="alertdialog"]');
    const id = dialog?.getAttribute("aria-labelledby");
    named = !!id && document.getElementById(id)?.textContent === "Sure?";
  });
  const go = [...container.querySelectorAll("button")].find((b) => b.textContent === "Go");
  await act(async () => go.click());
  assert.equal(named, true);
  await act(async () => root.unmount());
});
