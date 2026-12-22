// Slack dates in mrkdwn and rich_text: the server and the first client render agree (so hydration
// is clean whatever the time zones), then the viewer sees their local time, worded as Slack words
// it. Every expected string was read off real Slack on 2026-12-22 (viewer in Pacific time).
// Run against the built dist/ (CI builds first).

import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

process.env.TZ = "UTC";

const window = new Window();
globalThis.window = window;
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = (await import("react")).default;
const { act } = await import("react");
const ReactDOMServer = (await import("react-dom/server")).default;
const { createRoot, hydrateRoot } = await import("react-dom/client");
const { Message } = await import("../dist/index.mjs");

const NOW = 1797921772; // Mon Dec 21 2026, 22:42:52 in Los Angeles; already Dec 22 in UTC
const TODAY = 1797900000; // 4:40 PM that day in Los Angeles; Dec 22, 12:40 AM in UTC
const DAY = 86400;

// node:test's mock timers print a warning that the hydration test would read as a React error
const RealDate = Date;
let clock = NOW;
class FixedDate extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [clock * 1000]));
  }
  static now() {
    return clock * 1000;
  }
}
beforeEach(() => {
  clock = NOW;
  globalThis.Date = FixedDate;
});
afterEach(() => {
  globalThis.Date = RealDate;
  process.env.TZ = "UTC";
});

const mrkdwn = (text) => ({ type: "section", text: { type: "mrkdwn", text } });
const richDate = (date) => ({
  type: "rich_text",
  elements: [{ type: "rich_text_section", elements: [{ type: "date", ...date }] }],
});
const message = (blocks, props) =>
  React.createElement(Message, {
    blocks,
    logo: "",
    name: "",
    theme: "light",
    withoutWrapper: true,
    ...props,
  });

const dates = (container) =>
  [...container.querySelectorAll(".slack_date")].map((d) => d.textContent);

/** What a viewer in Los Angeles sees. */
const seen = async (blocks, props) => {
  process.env.TZ = "America/Los_Angeles";
  const container = document.createElement("div");
  const root = createRoot(container);
  await act(async () => root.render(message(blocks, props)));
  const texts = dates(container);
  await act(async () => root.unmount());
  return texts;
};
const format = async (timestamp, token_string) =>
  (await seen([mrkdwn(`<!date^${timestamp}^${token_string}|fb>`)]))[0];

test("a server in another time zone hydrates cleanly, then shows the viewer's local time", async () => {
  const blocks = [
    mrkdwn(`<!date^${TODAY}^{date_long} {time}|fb>`),
    mrkdwn(`<!date^${TODAY}^{date_pretty} at {time}|fb>`),
    mrkdwn(`<!date^${TODAY}^{ago}|fb>`),
    richDate({ timestamp: TODAY, format: "{date_num} {time_secs}" }),
  ];
  const html = ReactDOMServer.renderToString(message(blocks));

  // the browser: another zone, and a page that was cached for a month
  process.env.TZ = "America/Los_Angeles";
  clock = NOW + 30 * DAY;
  const container = document.createElement("div");
  container.innerHTML = html;
  assert.deepEqual(dates(container), [
    "Tuesday, December 22nd, 2026 12:40 AM",
    "December 22nd, 2026 at 12:40 AM",
    "December 22nd, 2026",
    "2026-12-22 12:40:00 AM",
  ]);

  const errors = [];
  const original_error = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  try {
    await act(async () => {
      hydrateRoot(container, message(blocks), {
        onRecoverableError: (e) => errors.push(String(e)),
      });
    });
  } finally {
    console.error = original_error;
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(dates(container), [
    "Monday, December 21st 4:40 PM",
    "December 21st at 4:40 PM",
    "1 month ago",
    "2026-12-21 4:40:00 PM",
  ]);
});

test("each token reads as it does in Slack", async () => {
  const all =
    "x {date_num} | {date_slash} | {date_long} | {date_long_full} | {date_long_pretty} | {date} | " +
    "{date_pretty} | {date_short} | {date_short_pretty} | {day_divider_pretty} | {time} | {time_secs}";
  assert.equal(
    await format(TODAY, all),
    "x 2026-12-21 | 12/21/2026 | Monday, December 21st | December 21st, 2026 | today | " +
      "December 21st | today | Dec 21 | today | Today | 4:40 PM | 4:40:00 PM",
  );
  // earlier this year
  assert.equal(
    await format(1796200000, all),
    "x 2026-12-02 | 12/02/2026 | Wednesday, December 2nd | December 2nd, 2026 | " +
      "Wednesday, December 2nd | December 2nd | December 2nd | Dec 2 | Dec 2 | " +
      "Wednesday, December 2nd | 12:26 AM | 12:26:40 AM",
  );
  // next year but near: no year, except in the divider
  assert.equal(
    await format(1801900000, "x {date_long} | {date} | {date_short} | {day_divider_pretty}"),
    "x Friday, February 5th | February 5th | Feb 5 | February 5th, 2027",
  );
  // a year ago
  assert.equal(
    await format(1766383200, "x {date_long} | {date_pretty} | {date_short} | {day_divider_pretty}"),
    "x Sunday, December 21st, 2025 | December 21st, 2025 | Dec 21, 2025 | December 21st, 2025",
  );
});

test("the year appears beyond 182 days either way", async () => {
  assert.equal(await format(NOW - 181 * DAY, "{date_short}"), "Jun 23");
  assert.equal(await format(NOW - 182 * DAY, "{date_short}"), "Jun 22, 2026");
  assert.equal(await format(NOW + 181 * DAY, "{date_short}"), "Jun 20");
  assert.equal(await format(NOW + 183 * DAY, "{date_short}"), "Jun 22, 2027");
});

test("ordinals", async () => {
  const day = async (d) => format(Date.UTC(2026, 11, d, 20) / 1000, "{date_long_full}");
  for (const [d, text] of [
    [1, "1st"],
    [3, "3rd"],
    [11, "11th"],
    [12, "12th"],
    [13, "13th"],
    [23, "23rd"],
    [30, "30th"],
    [31, "31st"],
  ])
    assert.equal(await day(d), `December ${text}, 2026`);
});

test("a relative day is capitalized only when it opens the text", async () => {
  assert.equal(await format(TODAY, "{date_pretty} at {time}"), "Today at 4:40 PM");
  assert.equal(await format(TODAY, "on {date_pretty}"), "on today");
  assert.equal(await format(TODAY, "{time} {time} {date_pretty}"), "4:40 PM 4:40 PM today");
  assert.equal(await format(1797830000, "{date_long_pretty}"), "Yesterday");
  assert.equal(await format(1798010000, "x {date_short_pretty}"), "x tomorrow");
});

test("{ago} rounds as Slack does", async () => {
  const ago = (seconds) => format(NOW - seconds, "{ago}");
  const minutes = 60;
  const hours = 3600;
  for (const [seconds, text] of [
    [20, "< 1 minute ago"],
    [50, "1 minute ago"],
    [89, "1 minute ago"],
    [100, "2 minutes ago"],
    [56 * minutes, "1 hour ago"],
    [89 * minutes, "1 hour ago"],
    [91.5 * minutes, "2 hours ago"],
    [23.8 * hours, "24 hours ago"],
    [47.4 * hours, "1 day ago"],
    [48.5 * hours, "2 days ago"],
    [61 * hours, "3 days ago"],
    [29.6 * DAY, "30 days ago"],
    [44 * DAY, "1 month ago"],
    [46 * DAY, "2 months ago"],
    [359 * DAY, "12 months ago"],
    [366 * DAY, "1 year ago"],
    [540 * DAY, "1 year ago"],
    [555 * DAY, "2 years ago"],
    [-30, "In < 1 minute"],
    [-110, "In 2 minutes"],
    [-31 * DAY, "In 1 month"],
  ])
    assert.equal(await ago(Math.round(seconds)), text, `${seconds}s`);
  assert.equal(await format(NOW + 21.7 * hours, "starts {ago}"), "starts in 22 hours");
});

test("an unknown token or an empty format shows the fallback", async () => {
  assert.equal(await format(TODAY, "{nope} {date}"), "fb");
  assert.equal(await format(TODAY, ""), "fb");
  assert.deepEqual(await seen([richDate({ timestamp: TODAY, format: "{nope}", fallback: "rt" })]), [
    "rt",
  ]);
});

test("a rich_text date links to its url, and hands url and fallback to hooks.date", async () => {
  const block = richDate({
    timestamp: TODAY,
    format: "{date_long}",
    url: "https://example.com/",
    fallback: "rt",
  });
  const html = ReactDOMServer.renderToStaticMarkup(message([block]));
  assert.match(html, /<a href="https:\/\/example\.com\/"[^>]*>Tuesday, December 22nd, 2026<\/a>/);

  const calls = [];
  ReactDOMServer.renderToStaticMarkup(message([block], { hooks: { date: (d) => calls.push(d) } }));
  assert.deepEqual(calls, [
    {
      fallback: "rt",
      timestamp: String(TODAY),
      format: "{date_long}",
      link: "https://example.com/",
    },
  ]);
});
