// Slack added tag, citation, file, list_record and salesforce_data_field rich text elements
// (@slack/types, 2026-12-14). The section renderer returned null for any type it didn't know,
// so all five vanished and left gaps like "The signed contract is .". These lock in the tag pill,
// the plain-text fallback for the other four, and the same fallback for types Slack adds later.
// Run against the built dist/ via Node's built-in runner (CI builds first).

import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { Message } from "../dist/index.mjs";

const render = (elements) =>
  ReactDOMServer.renderToStaticMarkup(
    React.createElement(Message, {
      logo: "logo.png",
      name: "Tester",
      theme: "light",
      withoutWrapper: true,
      blocks: [{ type: "rich_text", elements: [{ type: "rich_text_section", elements }] }],
    }),
  );

const textOf = (html) => html.replace(/<[^>]+>/g, "");

test("renders a tag as a pill with its color", () => {
  const out = render([
    { type: "text", text: "Status: " },
    { type: "tag", text: "Shipped", color: "green" },
  ]);

  assert.match(out, /slack_blocks_to_jsx__rich_text_section_element_tag/);
  assert.match(out, /data-tag-color="green"/);
  assert.match(out, /bg-\[#E3F4EA\]/);
  assert.match(textOf(out), /Status: Shipped/);
});

test("renders a tag without a color as a neutral pill", () => {
  const out = render([{ type: "tag", text: "Draft" }]);

  assert.match(out, /slack_blocks_to_jsx__rich_text_section_element_tag/);
  assert.doesNotMatch(out, /data-tag-color/);
  assert.match(out, /bg-\[#EBEBEB\]/);
  assert.match(textOf(out), /Draft/);
});

test("falls back to neutral for an unknown tag color", () => {
  const out = render([{ type: "tag", text: "Odd", color: "pink" }]);

  assert.match(out, /bg-\[#EBEBEB\]/);
});

test("keeps the tag's style", () => {
  const out = render([{ type: "tag", text: "Hot", color: "red", style: { italic: true, strike: true } }]);
  const tag = out.match(/<span[^>]*element_tag[^>]*>/)?.[0] ?? "";

  assert.match(tag, /italic/);
  assert.match(tag, /line-through/);
});

test("shows a citation's text instead of dropping it", () => {
  const out = render([
    { type: "text", text: "Revenue grew 12% " },
    {
      type: "citation",
      url: "https://example.com/q4",
      text: "Q4 report",
      index: 1,
      details: { citation_type: "web", title: "Q4 report" },
    },
  ]);

  assert.match(out, /data-element-type="citation"/);
  assert.match(textOf(out), /Revenue grew 12% Q4 report/);
});

test("shows a file's text, or 'File' when it has none", () => {
  assert.match(
    textOf(render([{ type: "text", text: "The signed contract is " }, { type: "file", file_id: "F1", text: "contract.pdf" }])),
    /The signed contract is contract\.pdf/,
  );
  assert.match(textOf(render([{ type: "file", file_id: "F1" }])), /File/);
});

test("shows a list record's text, or 'List item' when it has none", () => {
  assert.match(textOf(render([{ type: "list_record", file_id: "F1", text: "Launch" }])), /Launch/);
  assert.match(textOf(render([{ type: "list_record", file_id: "F1" }])), /List item/);
});

test("shows a Salesforce field's label, then its API name, then a generic label", () => {
  const sf = (extra) => textOf(render([{ type: "salesforce_data_field", salesforce_record_id: "001", ...extra }]));

  assert.match(sf({ salesforce_field_label: "Amount", salesforce_field_api_name: "Amount__c" }), /Amount(?!__c)/);
  assert.match(sf({ salesforce_field_api_name: "Amount__c" }), /Amount__c/);
  assert.match(sf({}), /Salesforce field/);
});

test("shows the text of an element type Slack adds later", () => {
  const out = render([{ type: "some_future_element", text: "Future thing", style: { bold: true } }]);
  const span = out.match(/<span[^>]*element_fallback[^>]*>/)?.[0] ?? "";

  assert.match(textOf(out), /Future thing/);
  assert.match(span, /data-element-type="some_future_element"/);
  assert.match(span, /font-semibold/);
});

test("still renders nothing for an unknown element without text", () => {
  const out = render([{ type: "some_future_element", id: "X1" }]);

  assert.doesNotMatch(out, /element_fallback/);
});

test("escapes fallback text", () => {
  const out = render([{ type: "file", file_id: "F1", text: "<img src=x onerror=alert(1)>" }]);

  assert.doesNotMatch(out, /<img/);
});
