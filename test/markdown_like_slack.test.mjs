// What a `markdown` block and `mrkdwn` text show, against what Slack showed for the same payload
// (desktop web, 2026-12-22).

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { Window } from "happy-dom";
import { Message } from "../dist/index.mjs";

const element = (block, props) =>
  React.createElement(Message, {
    logo: "logo.png",
    name: "Tester",
    theme: "light",
    blocks: [block],
    ...props,
  });

/** The block's html without the attributes, so each assertion reads as the markup alone. */
const html = (block, props) => {
  const { document } = new Window();
  document.body.innerHTML = ReactDOMServer.renderToStaticMarkup(element(block, props));
  const wrapper = document.querySelector(".slack_blocks_to_jsx--block_wrapper");
  for (const node of wrapper.querySelectorAll("*"))
    for (const { name } of [...node.attributes])
      if (!["href", "start", "checked"].includes(name)) node.removeAttribute(name);
  return wrapper;
};
const markdown = (text, props) => html({ type: "markdown", text }, props).firstChild.innerHTML;
const mrkdwn = (text, props) =>
  html({ type: "section", text: { type: "mrkdwn", text } }, props).textContent;

test("a markdown block breaks the line at every newline", () => {
  const broken = "<p>a<br>b</p>";
  assert.equal(markdown("a\nb"), broken);
  assert.equal(markdown("a  \nb"), broken);
  assert.equal(markdown("a\\\nb"), broken);
  assert.equal(markdown("ends with a colon:\nb"), "<p>ends with a colon:<br>b</p>");
});

test("a markdown block shows syntax Slack doesn't have as typed", () => {
  for (const [text, shown] of [
    ["A note[^1].\n\n[^1]: The note.", "<p>A note[^1].</p><p>[^1]: The note.</p>"],
    ["<b>html</b>", "<p>&lt;b&gt;html&lt;/b&gt;</p>"],
    ["~one~ ~~two~~", "<p>~one~ <del>two</del></p>"],
    ["$x$ $$y$$", "<p>$x$ $$y$$</p>"],
    [":::note\nhi\n:::", "<p>:::note<br>hi<br>:::</p>"],
    ['import x from "y"', '<p>import x from "y"</p>'],
  ])
    assert.equal(markdown(text), shown);
});

test("a markdown block parses inside html and drops comments", () => {
  assert.equal(
    markdown("<div>\n**b**\n</div>"),
    "<p>&lt;div&gt;<br><strong>b</strong><br>&lt;/div&gt;</p>",
  );
  assert.equal(markdown("<!-- alone -->\n\nafter"), "<p>after</p>");
});

test("a markdown block links to its images, and resolves references", () => {
  assert.equal(
    markdown("![alt](https://a.co/i.png) [l][x] ![pic][x]\n\n[x]: https://b.co"),
    '<p><a href="https://a.co/i.png">alt</a> <a href="https://b.co">l</a> <a href="https://b.co">pic</a></p>',
  );
});

test("a markdown block's lists: start, tight items, and tasks", () => {
  assert.equal(markdown("5. a\n6. b"), '<ol start="5"><li>a</li><li>b</li></ol>');
  assert.equal(markdown("- a\n\n- b\n\n  c"), "<ul><li>a</li><li>b<br>c</li></ul>");
  assert.equal(
    markdown("- [ ] open\n- [x] done\n  - child"),
    '<ul><li><input><div>open</div></li><li><input checked=""><div><s>done</s><ul><li>child</li></ul></div></li></ul>',
  );
});

test("a markdown block puts an item's code on its own line, as text", () => {
  const item = "<ul><li>a <strong>b</strong><br>x<br>y<br>c</li></ul>";
  assert.equal(markdown("- a **b**\n  ```\n  x\n  y\n  ```\n  c"), item);
  assert.equal(markdown("- a **b**\n\n  ```\n  x\n  y\n  ```\n\n  c"), item);
});

test("a markdown block keeps a quote inside a quote in the outer one", () => {
  assert.equal(markdown("> a\n>\n> > b"), "<blockquote><p>a</p><p>b</p></blockquote>");
});

test("a markdown block aligns table columns", () => {
  const out = ReactDOMServer.renderToStaticMarkup(
    element({ type: "markdown", text: "| a | b | c |\n|---|:-:|--:|\n| 1 | 2 | 3 |" }),
  );
  const alignments = [...out.matchAll(/<t[hd] class="[^"]*text-(left|center|right)/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(alignments, ["left", "center", "right", "left", "center", "right"]);
});

test("a markdown block keeps code as written", () => {
  assert.equal(
    markdown("```js\na\n\n  b &amp; c\n```"),
    "<pre><code>a\n\n  b &amp;amp; c</code></pre>",
  );
});

test("a markdown block resolves mentions, but not a bare @here", () => {
  const data = {
    users: [{ id: "U1", name: "Alice" }],
    channels: [{ id: "C1", name: "general" }],
    user_groups: [],
  };
  assert.equal(
    markdown("<@U1> <#C1> <!here> @here", { data }),
    "<p><span>@Alice</span> <span>#general</span> <span>@here</span> @here</p>",
  );
});

test("a markdown block decodes entities, common HTML 5 ones included", () => {
  assert.equal(markdown("&copy; &#169; &check; &nope;"), "<p>© © ✓ &amp;nope;</p>");
});

test("mrkdwn shows markdown it doesn't support as typed", () => {
  for (const text of [
    "# head",
    "a\n---\nb",
    "| a | b |\n|-|-|\n| 1 | 2 |",
    "$x$ $$y$$",
    ":::note\nhi\n:::",
    'import x from "y"',
    "A note[^1]",
  ])
    assert.equal(mrkdwn(text), text);
});

test("mrkdwn decodes only Slack's three escapes, once, in code too", () => {
  assert.equal(mrkdwn("&copy;&nbsp;&#169;&quot;"), "&copy;&nbsp;&#169;&quot;");
  assert.equal(mrkdwn("&amp;lt;"), "&lt;");
  assert.equal(mrkdwn("`&lt;b &amp;amp; &copy;`"), "<b &amp; &copy;");
});

test("a link's address keeps its query", () => {
  const { innerHTML } = html({
    type: "section",
    text: { type: "mrkdwn", text: "<https://a.co?a=1&amp;copy=2|l> https://b.co/?a=1&copy=2" },
  });
  assert.match(innerHTML, /href="https:\/\/a\.co\?a=1&amp;copy=2"/);
  assert.match(innerHTML, /href="https:\/\/b\.co\/\?a=1&amp;copy=2"/);
});

test("an unknown emoji and a time keep their colons", () => {
  const rich_text = {
    type: "rich_text",
    elements: [{ type: "rich_text_section", elements: [{ type: "emoji", name: "nope_x" }] }],
  };
  assert.equal(html(rich_text).textContent, ":nope_x:");
  assert.equal(mrkdwn(":nope_x: at 10:30:45"), ":nope_x: at 10:30:45");
  assert.equal(
    html({ type: "markdown", text: ":nope_x: at 10:30:45" }).textContent,
    ":nope_x: at 10:30:45",
  );
  assert.equal(html({ type: "markdown", text: "\\:tada\\:" }).textContent, ":tada:");
});

test("a skin tone reaches hooks.emoji apart from the name, as rich_text gives it", () => {
  const seen = [];
  const hooks = { emoji: (data, parse) => (seen.push(data), parse(data)) };
  assert.equal(mrkdwn(":wave::skin-tone-3:", { hooks }), "👋🏼");
  assert.equal(
    html({ type: "markdown", text: ":wave::skin-tone-3:" }, { hooks }).textContent,
    "👋🏼",
  );
  assert.deepEqual(seen, Array(2).fill({ name: "wave", skin_tone: 3 }));
});

test("the package installs nothing but its peers", () => {
  const { dependencies = {} } = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url)),
  );
  assert.deepEqual(Object.keys(dependencies), []);
  for (const file of ["index.js", "index.mjs", "index.d.ts"]) {
    const code = readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
    const imports = [...code.matchAll(/(?:from ?|require\()"([^"]+)"/g)].map((m) => m[1]);
    for (const name of imports)
      assert.match(name, /^react(-dom)?(\/|$)/, `${file} imports ${name}`);
  }
});
