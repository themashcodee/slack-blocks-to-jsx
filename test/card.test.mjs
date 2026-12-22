// Card text fields, per https://docs.slack.dev/reference/block-kit/blocks/card-block.
// Run against the built dist/ (CI builds first).

import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { Message } from "../dist/index.mjs";

const render = (card) =>
  ReactDOMServer.renderToStaticMarkup(
    React.createElement(Message, {
      logo: "logo.png",
      name: "Tester",
      theme: "light",
      blocks: [{ type: "card", title: { type: "plain_text", text: "Offsite" }, ...card }],
    }),
  );

test("a card shows its subtext between the body and the actions", () => {
  const html = render({
    body: { type: "mrkdwn", text: "Two days in Lisbon" },
    subtext: { type: "mrkdwn", text: "*12* people accepted" },
    actions: [{ type: "button", action_id: "join", text: { type: "plain_text", text: "Join" } }],
  });
  const [body, subtext, actions] = ["card_body mt-1", "card_subtext", "card_actions"].map((name) =>
    html.indexOf(name),
  );
  assert.ok(body > -1 && body < subtext && subtext < actions);
  assert.match(html.slice(subtext, actions), /<strong>.*12.*<\/strong>/);
});

test("a card without subtext renders no subtext row", () => {
  assert.doesNotMatch(render({}), /card_subtext/);
});
