// Card text fields, icon and buttons, per https://docs.slack.dev/reference/block-kit/blocks/card-block.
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

const button = (label, style) => ({
  type: "button",
  action_id: label,
  text: { type: "plain_text", text: label },
  ...(style ? { style } : {}),
});

const buttonOrder = (html) => [...html.matchAll(/<button[^>]* id="([^"]+)"/g)].map(([, id]) => id);

test("a card shows its slack_icon next to the title", () => {
  const html = render({ slack_icon: { type: "icon", name: "calendar" } });
  const icon = html.indexOf('data-icon="calendar"');
  assert.ok(icon > -1 && icon < html.indexOf("card_title"));
});

test("an unknown slack_icon name renders no icon", () => {
  for (const name of ["not-an-icon", "constructor"]) {
    assert.doesNotMatch(render({ slack_icon: { type: "icon", name } }), /card_icon/);
  }
});

test("every icon name Slack documents renders", () => {
  const names =
    "archive book bookmark bot bug calendar call caret-left caret-right check clipboard code comment compass copy cube download edit email eye-closed eye-open file flag folder gear globe heart help image info key lightbulb link map mobile new-window pin plus refine refresh rocket save screen share sparkle star star-filled tag thumbs-down thumbs-up trash upload user warning".split(
      " ",
    );
  for (const name of names) {
    assert.match(render({ slack_icon: { type: "icon", name } }), /<path d="M/, name);
  }
});

test("three card buttons run danger, default, primary, with danger at the far left", () => {
  const html = render({
    actions: [button("accept", "primary"), button("maybe"), button("decline", "danger")],
  });
  assert.deepEqual(buttonOrder(html), ["decline", "maybe", "accept"]);
  assert.match(html, /mr-auto"><button[^>]* id="decline"/);
});

test("two card buttons stay together, with danger on the left", () => {
  const html = render({ actions: [button("keep"), button("remove", "danger")] });
  assert.deepEqual(buttonOrder(html), ["remove", "keep"]);
  assert.doesNotMatch(html, /mr-auto/);
});
