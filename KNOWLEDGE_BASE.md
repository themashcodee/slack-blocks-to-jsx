# slack-blocks-to-jsx — Knowledge Base

> Book-style knowledge base for the `slack-blocks-to-jsx` React library.
> Use the index below to jump to the section you need — do **not** read linearly.
> When code or architecture changes, update the relevant chapter here in the same PR.

---

## Table of Contents

| Ch. | Section                                                                | Topic                                                   |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------- |
| 0   | [§0](#chapter-0--how-to-use-this-knowledge-base)                       | **How to use this knowledge base**                      |
| 0   | [§0.1](#01-what-this-document-is)                                      | What this document is                                   |
| 0   | [§0.2](#02-how-to-read-it-effectively)                                 | How to read it effectively                              |
| 0   | [§0.3](#03-when-to-update-it)                                          | When to update it                                       |
| 0   | [§0.4](#04-how-to-update-it)                                           | How to update it                                        |
| 0   | [§0.5](#05-style-rules)                                                | Style rules                                             |
| 0   | [§0.6](#06-who-maintains-this)                                         | Who maintains this                                      |
| 1   | [§1](#chapter-1--overview)                                             | Overview, identity, links                               |
| 1   | [§1.1](#11-package-identity)                                           | Package identity                                        |
| 1   | [§1.2](#12-what-it-does)                                               | What it does                                            |
| 1   | [§1.3](#13-repo--publish-links)                                        | Repo and publish links                                  |
| 2   | [§2](#chapter-2--installation--runtime-requirements)                   | Installation & runtime requirements                     |
| 2   | [§2.1](#21-install-command)                                            | Install command                                         |
| 2   | [§2.2](#22-peer-dependencies)                                          | Peer dependencies                                       |
| 2   | [§2.3](#23-runtime-dependencies)                                       | Runtime dependencies                                    |
| 2   | [§2.4](#24-css-import-requirement)                                     | CSS import requirement                                  |
| 3   | [§3](#chapter-3--public-api)                                           | Public API                                              |
| 3   | [§3.1](#31-exports-from-srcindexts)                                    | Exports from `src/index.ts`                             |
| 3   | [§3.2](#32-message-component-props)                                    | `Message` component props                               |
| 3   | [§3.3](#33-header-component)                                           | `Header` component                                      |
| 3   | [§3.4](#34-blockwrapper-component)                                     | `BlockWrapper` component                                |
| 3   | [§3.5](#35-component-dispatcher)                                       | Component dispatcher                                    |
| 3   | [§3.6](#36-modal-component)                                            | `Modal` component                                       |
| 4   | [§4](#chapter-4--blocks-reference)                                     | Blocks reference                                        |
| 4   | [§4.1](#41-layout--structure-blocks)                                   | Layout & structure blocks (section, divider, header)    |
| 4   | [§4.2](#42-media-blocks)                                               | Media blocks (image, video, file)                       |
| 4   | [§4.3](#43-interactive-blocks)                                         | Interactive blocks (actions, input, context_actions)    |
| 4   | [§4.4](#44-content-blocks)                                             | Content blocks (context, table, data_table, markdown)   |
| 4   | [§4.5](#45-ai-workflow-blocks)                                         | AI/workflow blocks (plan, task_card, question)                    |
| 4   | [§4.6](#46-status--rich-container-blocks-added-v110--slack-2026-04-16) | Status & rich-container blocks (alert, card, carousel)  |
| 4   | [§4.7](#47-rich-text-block)                                            | Rich text block (deep dive)                             |
| 5   | [§5](#chapter-5--elements-reference)                                   | Elements reference                                      |
| 5   | [§5.1](#51-button-family)                                              | Button family (button, workflow_button)                 |
| 5   | [§5.2](#52-single-select-menus)                                        | Single-select menus                                     |
| 5   | [§5.3](#53-multi-select-menus)                                         | Multi-select menus                                      |
| 5   | [§5.4](#54-choice-elements)                                            | Choice elements (radio_buttons, checkboxes)             |
| 5   | [§5.5](#55-text--input-elements)                                       | Text & input elements                                   |
| 5   | [§5.6](#56-date--time-pickers)                                         | Date & time pickers                                     |
| 5   | [§5.7](#57-file-upload--rich-text-input)                               | File upload & rich text input                           |
| 5   | [§5.8](#58-display-elements)                                           | Display elements (image, overflow, feedback, icon, url) |
| 6   | [§6](#chapter-6--type-system)                                          | Type system                                             |
| 6   | [§6.1](#61-typeslayoutts)                                              | `types/layout.ts` — block union                         |
| 6   | [§6.2](#62-typeselementsts)                                            | `types/elements.ts` — element union                     |
| 6   | [§6.3](#63-typesobjectsts)                                             | `types/objects.ts` — composition objects                |
| 6   | [§6.4](#64-typesrich_text_elementts)                                   | `types/rich_text_element.ts`                            |
| 7   | [§7](#chapter-7--state--render-hooks)                                  | State & render hooks                                    |
| 7   | [§7.1](#71-data-prop-users-channels-usergroups)                        | `data` prop                                             |
| 7   | [§7.2](#72-hooks-prop-custom-renderers)                                | `hooks` prop                                            |
| 7   | [§7.3](#73-useglobaldata-hook)                                         | `useGlobalData` internal hook                           |
| 7   | [§7.4](#74-urltransform-prop-url-scheme-allowlist)                     | `urlTransform` prop (URL scheme allowlist)              |
| 7   | [§7.5](#75-hooksonaction-and-element-state)                            | `hooks.onAction` and element state                      |
| 8   | [§8](#chapter-8--rendering-pipeline)                                   | Rendering pipeline                                      |
| 8   | [§8.1](#81-dispatcher-flow)                                            | Dispatcher flow                                         |
| 8   | [§8.2](#82-markdown-parser)                                            | Markdown parser (Yozora + custom Slack tokenizers)      |
| 8   | [§8.3](#83-emoji-parser)                                               | Emoji parser                                            |
| 8   | [§8.4](#84-composition-objects)                                        | Composition objects (text, confirm_dialog)              |
| 9   | [§9](#chapter-9--styling)                                              | Styling                                                 |
| 9   | [§9.1](#91-tailwind-scope)                                             | Tailwind scope                                          |
| 9   | [§9.2](#92-dark-mode)                                                  | Dark mode                                               |
| 9   | [§9.3](#93-css-build-pipeline)                                         | CSS build pipeline                                      |
| 10  | [§10](#chapter-10--build--distribution)                                | Build & distribution                                    |
| 10  | [§10.1](#101-tsup-config)                                              | tsup config                                             |
| 10  | [§10.2](#102-tsconfig)                                                 | tsconfig                                                |
| 10  | [§10.3](#103-scripts)                                                  | npm scripts                                             |
| 10  | [§10.4](#104-dist-output)                                              | dist/ output                                            |
| 10  | [§10.5](#105-npm-publish-hygiene)                                      | npm publish hygiene                                     |
| 11  | [§11](#chapter-11--release-process)                                    | Release process                                         |
| 12  | [§12](#chapter-12--test-fixtures)                                      | Test fixtures                                           |
| 13  | [§13](#chapter-13--complete-file-tree)                                 | Complete file tree                                      |
| 14  | [§14](#chapter-14--architectural-conventions)                          | Architectural conventions                               |
| 15  | [§15](#chapter-15--playground)                                         | Playground (contributor-only, not in npm package)       |
| 15  | [§15.1](#151-what-it-is)                                               | What it is                                              |
| 15  | [§15.2](#152-folder-layout)                                            | Folder layout                                           |
| 15  | [§15.3](#153-how-hmr-works)                                            | How HMR works                                           |
| 15  | [§15.4](#154-running-it)                                               | Running it                                              |
| 15  | [§15.5](#155-how-it-is-excluded-from-npm)                              | How it is excluded from npm                             |
| 15  | [§15.6](#156-adding-a-new-fixture)                                     | Adding a new fixture                                    |
| 16  | [§16](#chapter-16--change-log-of-this-doc)                             | Change log of this doc                                  |

---

## Chapter 0 — How to use this knowledge base

### 0.1 What this document is

A chapter-indexed field manual covering the entire `slack-blocks-to-jsx` codebase — architecture, public API, every block and element, the type system, the rendering pipeline, build tooling, and release process. It is **not** a tutorial and **not** the source of truth (the code is). It is the fastest way to answer "where does X live?" and "how does X work?" without re-reading source.

Think of it as a reference book, not a textbook. Look up, don't read through.

### 0.2 How to read it effectively

1. **Always start at the TOC.** Never scroll the body looking for a topic — use the index.
2. **Jump by anchor link.** Every TOC entry is clickable and drops you at the exact section.
3. **Read the smallest unit needed.** A section is written to stand on its own; you rarely need the surrounding chapter.
4. **Follow the cross-references.** `see §4.7` means "jump to Chapter 4, Section 7" — do that instead of searching again.
5. **Gap = signal.** If the TOC doesn't answer your question, the doc is stale. Fix it after you learn the answer from the code (see §0.3–§0.4).

Quick routing by task:

| If you're asking…                    | Go to                |
| ------------------------------------ | -------------------- |
| What file is X in?                   | Ch. 13 (file tree)   |
| What does the public API export?     | Ch. 3                |
| How is block/element X implemented?  | Ch. 4 / Ch. 5        |
| What's the type of X?                | Ch. 6                |
| How do mentions / mrkdwn get parsed? | Ch. 8 §8.2           |
| How does styling / dark mode work?   | Ch. 9                |
| How do I ship a change?              | Ch. 10 / Ch. 11      |
| What rule governs X?                 | Ch. 14 (conventions) |

### 0.3 When to update it

Update the knowledge base in the **same PR** as the code change, never in a follow-up. Treat these as mandatory triggers:

- A block or element is added, renamed, removed, or has its props changed → update Ch. 4 / Ch. 5 + Ch. 6.
- A public export is added or removed from `src/index.ts` → update Ch. 3.
- Build tooling changes (`tsup.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`) → update Ch. 9 / Ch. 10.
- Peer deps, runtime deps, Node/React target shifts → update Ch. 2.
- A file moves, is deleted, or a folder is renamed → update Ch. 13.
- The release or publish process changes → update Ch. 11.
- A new architectural rule emerges (or an existing one changes) → update Ch. 14.
- A new test fixture is added under `test-blocks/` → update Ch. 12.

If the KB and code diverge by even one commit, the KB stops being trustable. Don't let that happen.

### 0.4 How to update it

1. Find the affected chapter via the TOC (do **not** grep the whole file — use the index).
2. Edit only the relevant section. Keep style consistent with §0.5.
3. **Add** a new section if needed: give it a number (`§4.8`), add a TOC row, and match the existing anchor format (lowercase, hyphen-separated, strip punctuation).
4. If you break an existing anchor (renamed a heading), search for `§X.Y` cross-references and update them.
5. Log the change in **Ch. 15 — Change log of this doc** with: date, author, one-line summary.
6. Review the diff: TOC row, body section, change log row — all three should appear.

### 0.5 Style rules

- **Tables** for enumerations ("list of X with properties Y and Z").
- **Prose** for concepts and rationale.
- **Code blocks** for type signatures, short examples, prop shapes — never for paragraphs.
- **Backticks** for file paths, identifiers, tool names, package names.
- **Don't duplicate source.** Summarize intent and link to the file path; the code is the truth.
- **Self-contained sections.** Assume the reader lands mid-book; don't say "as we saw above" without a `§` reference.
- **Every new heading gets a TOC row.**

### 0.6 Who maintains this

Whoever makes the code change owns the KB update for that change. When Claude/Cowork is driving, I update the KB in the same turn as the code edit and log it in Ch. 15. If you ever spot KB drift, flag it and I'll reconcile.

---

## Chapter 1 — Overview

### 1.1 Package identity

| Field           | Value                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Name            | `slack-blocks-to-jsx`                                                                                 |
| Current version | `1.0.3` (see `package.json`)                                                                          |
| License         | MIT                                                                                                   |
| Author          | Manish Panwar (`codeemash@gmail.com`)                                                                 |
| Package manager | pnpm                                                                                                  |
| Node target     | ES2016 via tsup                                                                                       |
| Keywords        | `slack`, `slack-blocks`, `slack-blocks-to-jsx`, `slack-blocks-to-react`, `slack-blocks-to-react-comp` |

### 1.2 What it does

Renders a Slack Block Kit `blocks[]` payload as React/JSX with pixel-close styling to the real Slack UI. Used to preview Slack messages, modals, and interactive surfaces inside any React app. Ships CJS, ESM, type declarations, and a single compiled CSS file.

### 1.3 Repo and publish links

- Repository: `https://github.com/themashcodee/slack-blocks-to-jsx.git`
- npm: `https://www.npmjs.com/package/slack-blocks-to-jsx`

---

## Chapter 2 — Installation & runtime requirements

### 2.1 Install command

```bash
npm install slack-blocks-to-jsx
# or
pnpm add slack-blocks-to-jsx
```

### 2.2 Peer dependencies

```jsonc
{
  "react": "^17 || ^18 || ^19",
  "react-dom": "^17 || ^18 || ^19",
}
```

`.npmrc` enables `auto-install-peers=true`.

### 2.3 Runtime dependencies

None. The markdown parser (`@yozora/*`, dev dependencies) is compiled into `dist/`, so nothing is installed besides the peers. `test/markdown_like_slack.test.mjs` holds this.

### 2.4 CSS import requirement

Users must import the compiled stylesheet once in their app entry:

```ts
import "slack-blocks-to-jsx/dist/style.css";
```

All classes are prefixed under `#slack_blocks_to_jsx` (see §9.1) so they do not leak.

---

## Chapter 3 — Public API

### 3.1 Exports from `src/index.ts`

```ts
export * from "./message"; // Message, MessageProps
export * from "./modal"; // Modal, ModalProps, ModalView (§3.6)
export type { BlockAction } from "./store"; // hooks.onAction payload (§7.5)
export * from "./types"; // Block, Element, TextObject, etc.
export { safeUrl } from "./utils/safe_url"; // default URL filter, for wrapping in a custom urlTransform
export type { UrlKind, UrlTransform } from "./utils/safe_url";
```

Nothing else is intentionally public.

### 3.2 `Message` component props

File: `src/message.tsx`.

```ts
type MessageProps = {
  blocks: Block[];
  logo: string;
  name: string;
  time?: Date; // defaults to new Date()
  className?: string;
  style?: React.CSSProperties;
  theme?: "light" | "dark";
  showBlockKitDebug?: boolean; // shows a "Open in Block Kit Builder" link
  unstyled?: boolean; // default false; skip shipping classes
  withoutWrapper?: boolean; // skip the outer container + header
  data?: {
    users?: { id: string; name: string }[];
    channels?: { id: string; name: string }[];
    user_groups?: { id: string; name: string }[];
  };
  hooks?: GlobalStore["hooks"]; // see §7.2
  urlTransform?: UrlTransform; // default safeUrl; see §7.4
};
```

Rendered DOM shape:

```html
<div id="slack_blocks_to_jsx" data-theme="light|dark">
  <header name="{name}" time="{time}" />
  <BlockList blocks={blocks} />  <!-- src/block_list.tsx, shared with Modal -->
</div>
```

`BlockList` renders `.slack_blocks_to_jsx--blocks` and keys each `BlockWrapper` by `block_id` (position when absent, see §7.5). `useActiveTheme` (same file) resolves `theme` or the live system preference for both `Message` and `Modal`.

### 3.3 `Header` component

File: `src/header.tsx`. Renders app name (bold) + `APP` badge + `HH:mm` timestamp.

### 3.4 `BlockWrapper` component

File: `src/block_wrapper.tsx`. Thin wrapper that sets dark-mode text color and `break-words`.

### 3.5 Component dispatcher

File: `src/components/index.tsx`.

```ts
getBlockComponent(block: Block): ReactElement | null
getElementComponent(element: Element, block_id?: string, label?: string): ReactElement | null
```

`actions`, `context_actions`, `section` (accessory) and `input` pass their `block_id` so elements can report it through `hooks.onAction` (§7.5); `input` also passes its label text, which `plain_text_input` uses as its accessible name.

Switch on `block.type` / `element.type`. Returns `null` for unsupported types, so unknown Slack block additions won't crash — they just render nothing.

### 3.6 `Modal` component

File: `src/modal.tsx`.

```ts
type ModalView = {
  title: TextObject<"plain_text">;
  type?: "modal"; // accepted so a views.open payload passes as is
  submit?: TextObject<"plain_text">; // primary button, omitted = no submit button
  submit_disabled?: boolean;
  close?: TextObject<"plain_text">; // defaults to "Cancel"
  blocks: Block[];
};
type ModalProps = Pick<MessageProps, "theme" | "data" | "hooks" | "urlTransform" | "className" | "style"> & {
  view: ModalView;
  logo?: string; // app icon left of the title
  onSubmit?: (state: ViewState) => void; // Slack's view.state, see §7.5
  onClose?: () => void; // header X and footer close button
};
```

Slack's modal chrome (header with icon, title and X; scrolling body; footer with close + optional primary submit) around the same `BlockList` and `GlobalProvider` that `Message` uses. It renders a plain `role="dialog"` box inside its own `#slack_blocks_to_jsx` root: no portal, no overlay, no focus trap; the host positions it. `className`/`style` land on the box (`max-w-[520px] max-h-[85vh]`, override via `style`). Title and button labels render through `PlainText` (§8.4). Tests: `test/modal_and_actions.test.mjs`.

---

## Chapter 4 — Blocks reference

All block components live in `src/components/blocks/`. 17 block types are supported.

### 4.1 Layout & structure blocks

| Block     | File          | Key props                                           | Notes                                                                                 |
| --------- | ------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `section` | `section.tsx` | `text`, `fields`, `accessory`, `expand`, `block_id` | Workhorse block; accessory can stack vertically (see `utils/is_accessory_stacked.ts`) |
| `divider` | `divider.tsx` | `block_id`                                          | Horizontal rule                                                                       |
| `header`  | `header.tsx`  | `text` (plain_text, ≤150), `block_id`, `level?` (1-4) | Big bold title. `level` 1-4 maps to H1-H4 (size-distinguished); omit for legacy single-size rendering. |

### 4.2 Media blocks

| Block   | File        | Key props                                                                                                       |
| ------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `image` | `image.tsx` | `image_url` or `slack_file`, `alt_text`, `title`, `block_id`; collapsible title                                 |
| `video` | `video.tsx` | `video_url`, `thumbnail_url`, `title`, `alt_text`, `title_url`, `block_id`; collapsible; YouTube/Vimeo friendly |
| `file`  | `file.tsx`  | `external_id`, `source="remote"`, `block_id`                                                                    |

### 4.3 Interactive blocks

| Block             | File                  | Key props                                                                             |
| ----------------- | --------------------- | ------------------------------------------------------------------------------------- |
| `actions`         | `actions.tsx`         | `elements[]` (≤25) — routes to `getElementComponent` for every supported element type |
| `input`           | `input.tsx`           | `label` (plain text + emoji, never mrkdwn), `element`, `optional` (appends secondary " (optional)"), `hint`, `dispatch_action` (enter hint only when true and the text input's `trigger_actions_on` is absent or has `on_enter_pressed`) |
| `context_actions` | `context_actions.tsx` | `elements[]` (feedback/icon buttons for AI-response affordances)                      |

### 4.4 Content blocks

| Block      | File                 | Notes                                                                                                           |
| ---------- | -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `context`  | `context.tsx`        | Up to 10 mixed text + image elements                                                                            |
| `table`    | `table.tsx`          | `cells: Cell[][]`, optional `size`; cell alignment; bordered                                                    |
| `data_table` | `data_table.tsx`   | `rows: DataTableCell[][]` (first row is the header), `caption`, `page_size?` (1-100, default 5), `row_header_column_index?` (default 0). Semantic `<table>` with `<caption>`, `th scope="col"` headers and a `th scope="row"` row header. Clicking a header sorts the body client-side (numeric when every body cell in the column is `raw_number`, else alphabetical; toggles asc/desc; resets to page 1). Prev/next pagination with an "X–Y of N" indicator, hidden for a single page. `raw_text`/`rich_text` cells reuse `TableCellContent` from `table.tsx`; `action_cell` renders `ButtonElement`. No filter UI. |
| `markdown` | `markdown_block.tsx` | Renders **standard** markdown, parsed by `parseMarkdownBlock` (§8.2), as Slack does: every newline breaks the line, images are links to them, done tasks are struck, a quote in a quote joins the outer one, and footnotes, html, math and `~one~` show as typed. Emoji and mentions use the same components (and hooks) as the mrkdwn parser |

### 4.5 AI/workflow blocks

| Block       | File            | Key props                                                                                                    |
| ----------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| `plan`      | `plan.tsx`      | `title: string`, `tasks: TaskCardBlock[]` — sequential progress UI                                           |
| `task_card` | `task_card.tsx` | `task_id`, `title`, `status: pending \| in_progress \| complete \| error`, `details?`, `output?`, `sources?` |
| `question`  | `question.tsx`  | `questions: Question[]` (1-10), `submitted?`, `answers?`, `answered_by?`. Open: every question stacked, with radios or checkboxes (`multi_select`), an added Other option with a text field, a `<pre>` for the `preview` of a chosen option, and a Submit `ButtonElement` that reports Slack's payload through `hooks.onAction` (`action_id: ask_user_question_submit`, `value`: JSON of question text to answer, `""` when skipped). `submitted`: read-only answers and "Answered by". `fallback` is ignored. |

### 4.6 Status & rich-container blocks (added v1.1.0 — Slack 2026-04-16)

| Block      | File           | Key props                                                                                                                                                           | Notes                                                                                                                                                                                                                              |
| ---------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alert`    | `alert.tsx`    | `text: TextObject`, `level?: "default" \| "info" \| "warning" \| "error" \| "success"`, `block_id?`                                                                 | Single-line status banner. Each level gets its own icon and tinted border/background that adapts to light/dark theme. `role="status"` for screen readers. Unknown level falls back to `default`.                                   |
| `card`     | `card.tsx`     | `title?`, `subtitle?`, `body?`, `subtext?`, `hero_image?: CardImage`, `icon?: CardImage`, `slack_icon?: SlackIconObject`, `actions?: ButtonElement[]` (Slack allows 3), `block_id?`; supports `inCarousel` prop when nested | Rich container. Actions reuse the existing `ButtonElement` renderer (so `primary`/`danger` styles and `confirm` dialogs work for free). Hero image renders in a 16:9 frame above the title; icon renders inline next to the title. `slack_icon` renders there too, through `composition_objects/slack_icon.tsx` (Lucide look-alikes; `icon` wins if both are set). Buttons are right-aligned in Slack's order: `danger` first, `primary` last, and with 3 buttons `danger` sits at the far left. |
| `carousel` | `carousel.tsx` | `elements: CardBlock[]` (1–10), `block_id?`                                                                                                                         | Horizontally-scrollable gallery using CSS scroll-snap. Slides cap at 10; extra elements are dropped silently. Each slide passes `inCarousel` to the `Card` component for a fixed-width variant.                                    |
| `container` | `container.tsx` | `title?: TextObject<"plain_text">`, `rich_text_title?: RichTextBlock`, `subtitle?`, `icon?`, `child_blocks`, `width?`, `is_collapsible?`, `default_collapsed?`, `block_id?` | `rich_text_title` wins over `title` when both are set (as in Slack); its sections, quotes and list items render on one line through `RichTextSectionElement`, and its text and link labels form the group's `aria-label`. A plain `title` renders `verbatim`, so `:emoji:` codes and `<@U…>` markup stay as typed, as Slack shows them. |

### 4.6.1 Layout & auth provider blocks (Slack 2026-10-29)

| Block           | File                | Notes |
| --------------- | ------------------- | ----- |
| `layout`        | `layout.tsx`        | `label`, `is_label_visible?`, `rows: LayoutRow[]` (1-5, each with 1-3 `items`), `grid_lines?: "none" \| "rows" \| "outer"`, `fallback?`, `block_id?`. Each row is a wrapping flex row; items grow by weight (narrow 1, standard 2, wide 3, flex-basis 0) and have a per-width min width (96/144/192px), so they wrap in source order when the row is too narrow, and take a full line each below the `sm` breakpoint (Slack stacks on mobile). `horizontal_alignment` uses `items-start/center/end` with a `w-fit` content box; omitted, the content fills the cell. Child blocks render through `getBlockComponent` (so containers nest). `rows` draws an outer border plus `border-t` between rows; `outer` the border only; never vertical dividers. `fallback` is ignored. No grid/table ARIA. |
| `auth_provider` | `auth_provider.tsx` | Not on docs.slack.dev yet; fields follow the Java SDK's `AuthProviderBlock` (v1.53.0). Icon (`icon_url`, else a placeholder with the name's initial), `name`, `description`. Connected: a green dot with `connected_identity` · `connected_context`, plus the `accessory` overflow menu. Not connected: a Connect `ButtonElement` with `action_id: auth_provider_connect_<value>` opening `auth_url`. `disconnect_url` and `fallback` aren't rendered. |

### 4.7 Rich text block

Folder: `src/components/blocks/rich_text/`. The most involved block by far.

Dispatcher: `rich_text.tsx` switches on each entry of `elements: RichTextBlockElement[]` and delegates to:

- `rich_text_section.tsx` — text elements (text, link, message_mention, emoji, user, usergroup, channel, broadcast, color, tag, date), plus the fallback below
- `rich_text_list_wrapper.tsx` — ordered/unordered lists, nesting
- `rich_text_section_color.tsx` — colored background text
- `rich_text_section_emoji.tsx` — emoji + skin tone
- `rich_text_section_link.tsx`
- `rich_text_section_user.tsx`, `..._usergroup.tsx`, `..._channel.tsx`, `..._broadcast.tsx`
- `rich_text_section_tag.tsx` — `tag` as a colored pill; nine colors, neutral when `color` is missing or unknown
- `rich_text_section_fallback.tsx` — plain text for anything without its own renderer

Each text sub-element supports a `style: { code?, bold?, italic?, strike? }` map. Broadcasts are `@channel`, `@here`, `@everyone`.

A `message_mention` (what Slack sends when someone pastes a message's permalink) renders through `rich_text_section_link.tsx` as a bare link to its `url`, so it gets the same `urlTransform` check, `link` hook and styling as a `link`. Slack's "Private message" tag for viewers who can't open the source isn't shown: the library has no access data.

Elements without their own renderer never vanish silently. `rich_text_section_fallback.tsx` shows plain text for them, so a sentence doesn't end up with a gap: `citation` shows its `text`, `file` its `text` or "File", `list_record` its `text` or "List item", and `salesforce_data_field` its label, then its API name, then "Salesforce field" (Slack resolves the value itself, so it's never in the payload). Any other type with a string `text`, including types Slack adds later, shows that text; one without renders nothing. `data_table`'s plain-text helper uses the same fallback text for sorting and headers.

---

## Chapter 5 — Elements reference

All element components live in `src/components/elements/`. The dispatcher is `getElementComponent`.

### 5.1 Button family

| Element           | File                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `button`          | `button_element.tsx` — `text`, `action_id`, `url`, `value`, `style: primary\|danger`, `confirm`, `accessibility_label` |
| `workflow_button` | `workflow_button_element.tsx` — triggers a Slack workflow; supports `primary`/`danger` styles                          |

### 5.2 Single-select menus

| Element                | File                               | Notes                                                                        |
| ---------------------- | ---------------------------------- | ---------------------------------------------------------------------------- |
| `static_select`        | `static_select_element.tsx`        | `options[]` or `option_groups[]`, `initial_option`, `placeholder`, `confirm`, `show_search_input` (omitted = no search) |
| `external_select`      | `external_select_element.tsx`      | `min_query_length`                                                           |
| `users_select`         | `users_select_element.tsx`         | `initial_user`                                                               |
| `conversations_select` | `conversations_select_element.tsx` | `filter`, `default_to_current_conversation`                                  |
| `channels_select`      | `channels_select_element.tsx`      | `response_url_enabled`                                                       |

### 5.3 Multi-select menus

| Element                      | File                                     |
| ---------------------------- | ---------------------------------------- |
| `multi_static_select`        | `multi_static_select_element.tsx`        |
| `multi_external_select`      | `multi_external_select_element.tsx`      |
| `multi_users_select`         | `multi_users_select_element.tsx`         |
| `multi_conversations_select` | `multi_conversations_select_element.tsx` |
| `multi_channels_select`      | `multi_channels_select_element.tsx`      |

All support `max_selected_items` and `confirm`.

### 5.4 Choice elements

| Element         | File                                                                   |
| --------------- | ---------------------------------------------------------------------- |
| `radio_buttons` | `radio_buttons_element.tsx` — `options[]`, `initial_option`, `confirm` |
| `checkboxes`    | `checkboxes_element.tsx` — `options[]`, `initial_options[]`, `confirm` |

### 5.5 Text & input elements

| Element            | File                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `plain_text_input` | `plain_text_input.tsx` — `multiline` (textarea, else single-line `<input>`), `min_length`, `max_length`; named by the block label |
| `email_text_input` | `email_input_element.tsx`                                                                  |
| `url_text_input`   | `url_input_element.tsx`                                                                    |
| `number_input`     | `number_input_element.tsx` — `is_decimal_allowed`, `min_value`, `max_value`                |

### 5.6 Date & time pickers

| Element          | File                          | Value format                 |
| ---------------- | ----------------------------- | ---------------------------- |
| `datepicker`     | `date_picker_element.tsx`     | `YYYY-MM-DD`                 |
| `timepicker`     | `time_picker_element.tsx`     | `HH:mm`, optional `timezone` |
| `datetimepicker` | `datetime_picker_element.tsx` | Unix timestamp               |

These are the elements that trigger vertical stacking when used as section accessories (see `utils/is_accessory_stacked.ts`).

### 5.7 File upload & rich text input

| Element           | File                                                           |
| ----------------- | -------------------------------------------------------------- |
| `file_input`      | `file_input_element.tsx` — `filetypes[]`, `max_files`          |
| `rich_text_input` | `rich_text_input_element.tsx` — `initial_value`, `placeholder` |

### 5.8 Display elements

| Element            | File                           | Purpose                                         |
| ------------------ | ------------------------------ | ----------------------------------------------- |
| `image`            | `image_element.tsx`            | Display-only image; `image_url` or `slack_file` |
| `overflow`         | `overflow_menu_element.tsx`    | 3-dot menu, up to 5 options                     |
| `feedback_buttons` | `feedback_buttons_element.tsx` | thumbs up / down                                |
| `icon_button`      | `icon_button_element.tsx`      | small icon action (e.g. trash)                  |
| `url`              | `url_source_element.tsx`       | Clickable URL reference for task cards          |

---

## Chapter 6 — Type system

Types live in `src/types/` and are re-exported from `index.ts`.

### 6.1 `types/layout.ts`

Defines the `Block` union: `ActionsBlock | AlertBlock | CardBlock | CarouselBlock | ContextBlock | ContextActionsBlock | DataTableBlock | DividerBlock | FileBlock | HeaderBlock | ImageBlock | InputBlock | LayoutBlock | AuthProviderBlock | MarkdownBlock | PlanBlock | QuestionBlock | SectionBlock | TableBlock | TaskCardBlock | VideoBlock | RichTextBlock`. Each interface documents props with JSDoc pointing to Slack's official API docs.

Added in v1.1.0 to cover Slack's 2026-04-16 block launch:

- `AlertLevel = "default" | "info" | "warning" | "error" | "success"`
- `AlertBlock = { type: "alert"; text: TextObject; level?: AlertLevel; block_id? }`
- `CardImage = { image_url?: string; slack_file?: SlackFileObject; alt_text: string }` (shared helper for hero + icon)
- `CardBlock = { type: "card"; title?; subtitle?; body?; subtext?; hero_image?: CardImage; icon?: CardImage; slack_icon?: SlackIconObject; actions?: ButtonElement[]; block_id? }`
- `SlackIconObject = { type: "icon"; name: string }`
- `CarouselBlock = { type: "carousel"; elements: CardBlock[]; block_id? }`

Data table (Slack `data_table` block):

- `DataTableBlock = { type: "data_table"; rows: DataTableCell[][]; caption: string; page_size?; row_header_column_index?; block_id? }`
- `DataTableCell = DataTableRawTextCell | DataTableRawNumberCell | DataTableActionCell | RichTextBlock`
- `DataTableRawTextCell = { type: "raw_text"; text }`, `DataTableRawNumberCell = { type: "raw_number"; value: number; text? }`
- `DataTableActionCell = { type: "action_cell"; element: ButtonElement; fallback?: DataTableRawTextCell | DataTableRawNumberCell }`

Layout and auth provider (Slack `layout` and `auth_provider` blocks):

- `LayoutBlock = { type: "layout"; label: string; rows: LayoutRow[]; is_label_visible?; grid_lines?: "none" | "rows" | "outer"; fallback?: Block[]; block_id? }`
- `LayoutRow = { items: LayoutItem[] }`, `LayoutItem = { block: Block; width?: "narrow" | "standard" | "wide"; horizontal_alignment?: "start" | "center" | "end" }`
- `AuthProviderBlock = { type: "auth_provider"; value; name: TextObject<"plain_text">; is_connected: boolean; description?; icon_url?; auth_url?; disconnect_url?; connected_identity?; connected_context?; accessory?: OverflowMenuElement; fallback?: Block[]; block_id? }`

Question (Slack `question` block):

- `QuestionBlock = { type: "question"; questions: Question[]; submitted?; answers?: QuestionAnswer[]; answered_by?; fallback?: Block[]; block_id? }`
- `Question = { question; header; options: QuestionOption[]; multi_select? }`, `QuestionOption = { label; description?; preview? }`
- `QuestionAnswer = { question; answer; header?; selected_options?: string[]; other_text? }`

### 6.2 `types/elements.ts`

Defines the `Element` union for all 28 interactive/display elements. Every element carries optional `action_id` and `confirm` (except display-only ones).

### 6.3 `types/objects.ts`

Composition objects:

- `TextObject<T = "plain_text" | "mrkdwn">` — `{ type, text, emoji?, verbatim? }`
- `OptionObject` — `{ text, value, description?, url? }`
- `OptionGroupObject` — `{ label, options[] }`
- `ConfirmDialogObject` — `{ title, text, confirm, deny, style? }`
- `DispatchActionConfigObject` — `{ trigger_actions_on?: ("on_enter_pressed" | "on_character_entered")[] }`
- `FilterObject` — for conversation/channel selects
- `SlackFileObject` — `{ url?: string; id?: string }`
- `TriggerObject`, `WorkflowObject` — workflow_button payloads
- `Style` — `"primary" | "danger" | "confirm"`

### 6.4 `types/rich_text_element.ts`

`RichTextBlockElement` union: `text`, `link`, `message_mention`, `emoji`, `user`, `usergroup`, `channel`, `broadcast`, `color`, `preformatted`, `rich_text_list`, `rich_text_quote`, `rich_text_section`. Shared `Style = { code?, bold?, italic?, strike? }`.

---

## Chapter 7 — State & render hooks

State is kept in a React context defined in `src/store/useGlobalContext.tsx`.

### 7.1 `data` prop (users, channels, usergroups)

Passed through to `GlobalProvider`. Used by the mention tokenizers so `<@U123>` can render as `@manish` instead of the raw id.

```ts
data?: {
  users?:       { id: string; name: string }[]
  channels?:    { id: string; name: string }[]
  user_groups?: { id: string; name: string }[]
}
```

### 7.2 `hooks` prop (custom renderers)

Full shape:

```ts
type Hooks = {
  user?: (d: { id: string; name: string }) => ReactNode;
  channel?: (d: { id: string; name: string }) => ReactNode;
  usergroup?: (d: { id: string; name: string }) => ReactNode;
  atChannel?: (style?) => ReactNode;
  atEveryone?: (style?) => ReactNode;
  atHere?: (style?) => ReactNode;
  emoji?: (d, parse: () => ReactNode) => ReactNode;
  date?: (d) => ReactNode;
  link?: (input) => ReactNode; // the whole <a> replacement
  onAction?: (action: BlockAction) => void; // not a renderer; see §7.5
};
```

Useful for wiring mentions to internal routing or using Next.js `<Link>` for URLs.

`link` (which also renders `message_mention` elements) and `date` only receive URLs that passed `urlTransform` (§7.4). A rejected link skips the `link` hook and renders as an inert `<a>` with no `href`; a rejected date link reaches the `date` hook as `link: null`.

`GlobalProvider` uses the latest `hooks` prop on every render (it used to freeze the first one in state), so callbacks never go stale.

### 7.3 `useGlobalData` hook

Internal hook used by every component that needs access to `data`, `hooks` or `urlTransform`. Don't re-export; keep private.

### 7.4 `urlTransform` prop (URL scheme allowlist)

File: `src/utils/safe_url.ts` (default) and `src/store/useGlobalContext.tsx` (plumbing).

Block URLs are attacker-controlled input, and there is no single choke point: 19 `href=`/`src=` sinks across 13 files. Each sink therefore calls `urlTransform(url, kind)` from the store before rendering, where `kind` says which attribute the URL is bound for:

| `kind`  | Sink           | Default allowlist (`safeUrl`)   |
| ------- | -------------- | ------------------------------- |
| `link`  | `<a href>`     | `http`, `https`, `mailto`       |
| `image` | `<img src>`    | `http`, `https`, `data:image/*` |
| `frame` | `<iframe src>` | `http`, `https`                 |

Relative / scheme-relative URLs pass through. Anything else returns `undefined`, which React renders as a missing attribute — an inert element rather than a `""` self-link. Scheme detection normalises the way the URL parser does (strips leading C0/space, strips tabs and newlines, lower-cases), so `" javascript:"`, `"JaVaScRiPt:"` and `"java\nscript:"` are all rejected; the original string is what gets rendered when allowed.

```ts
type UrlKind = "link" | "image" | "frame";
type UrlTransform = (url: string, kind: UrlKind) => string | undefined;
```

`Message` (and `Modal`) accept `urlTransform?: UrlTransform` and hand it to `GlobalProvider`, which wraps it to tolerate the `undefined`/`null`/`""` that optional block fields produce, so sinks call `urlTransform` unconditionally. Consumers who legitimately render `slack://` or `app://` wrap `safeUrl` rather than replacing it. The markdown block's links, references and images all go through its `renderLink`, so they follow the one allowlist. The video iframe writes `src` after the `iframeProps` spread so the spread cannot reintroduce an unfiltered URL. Tests: `test/url_safety.test.mjs`.

`button` and `overflow` are the non-attribute sinks: without `hooks.onAction` they call `window.open` only with a URL that passed `urlTransform(url, "link")` (§7.5).

### 7.5 `hooks.onAction` and element state

File: `src/store/useGlobalContext.tsx` (type) and the six elements below.

```ts
type BlockAction = {
  type: string; // element type
  block_id: string | undefined; // parent block's block_id (threaded via getElementComponent, §3.5)
  action_id: string | undefined;
  value?: string;
  selected_option?: OptionObject;
  selected_options?: OptionObject[];
  selected_date?: string;
  selected_time?: string;
  selected_date_time?: number;
  url?: string; // after urlTransform(url, "link"); omitted when rejected
};
```

| Element               | Fires                              | Payload field                     |
| --------------------- | ---------------------------------- | --------------------------------- |
| `button`              | click, or confirm accepted         | `value`, `url` (omitted if unset) |
| `static_select`       | option chosen (after confirm)      | `selected_option`                 |
| `radio_buttons`       | option chosen (after confirm)      | `selected_option`                 |
| `multi_static_select` | option toggled (after confirm)     | `selected_options` (full list)    |
| `checkboxes`          | box toggled (after confirm)        | `selected_options` (full list)    |
| `plain_text_input`    | every change                       | `value`                           |
| `email_text_input`, `url_text_input`, `number_input` | every change | `value`                  |
| `datepicker` / `timepicker` | every change                 | `selected_date` / `selected_time` |
| `datetimepicker`      | change with both halves set        | `selected_date_time` (unix s)     |
| `overflow`            | option picked                      | `selected_option`, `url`          |

Field names follow Slack's `block_actions` payload. Elements keep their own local state; the hook only reports. When `onAction` is set, a url button or overflow option reports `urlTransform(url, "link")` (field omitted when rejected) and never calls `window.open`; without it, `window.open(safe_url, "_blank", "noopener,noreferrer")`. This intercepts buttons and overflow options only, not links. `GlobalProvider` reads `hooks` from the prop on every render (no state copy), so removing `onAction` takes effect at once. Every confirm-bearing element (button, radio, checkbox, static and multi select) goes through `useConfirm` in `confirm_dialog.tsx`: it stores the pending *intent* (a value, never a callback) and hands it on confirm to the current render's `apply`, which re-validates against the current options, selection, `max_selected_items` and hooks and drops what is no longer possible. A pending intent dies when `confirm` is removed or the element's identity key changes: a structural `JSON.stringify([action_id, initial_*])`, or `[action_id, url, value]` for a button. Radio and checkbox labels wrap their inputs (no `id`/`htmlFor`); radio `name` comes from `useInstanceId` (not `React.useId`, which is only unique per root, so two independently hydrated roots shared a group: every instance starts `undefined` and gets a page-unique id in its own mount effect, so markup is deterministic even for roots that hydrate later or after a client-only mount; `test/instance_id_react17.test.mjs` simulates React 17 by deleting `useId` from React 18, it is not a real React 17 run). Single-line `plain_text_input` and the select search fields swallow Enter (except IME composition) so it cannot submit a host form; the enter hint is visual only. Accessible names: trimmed block label, else placeholder, else a default.

**Modal state.** Every stateful element above except button and overflow calls `useElementState(block_id, action_id, entry)` (store): an effect publishes its `ElementState` (a Slack `view.state.values` entry; unset = `null`/`[]`) to `GlobalStore.reportState` and deletes it on unmount. Only `Modal` provides `reportState` (a ref-backed map, no re-render); elsewhere it is a no-op. `onSubmit` receives a JSON snapshot `{ values }`. Elements without `block_id` or `action_id` are skipped (Slack would generate ids).

State identity: `BlockList` keys blocks by `block_id` (prefixed `id:` so it cannot collide with a positional key), so element state follows its block when the host inserts or removes blocks above it. Elements that read `initial_option` / `initial_options` / `initial_value` hold their state in `useResettableState` (`src/utils/use_resettable_state.ts`), which resets during render when the initial value changes. `actions` / `context_actions` key elements by `action_id` (`elementKey`, positional fallback). `multi_static_select` drops stored picks whose option vanished or that exceed `max_selected_items` (render-phase reconcile). `static_select` and `multi_static_select` close their popup on an outside mousedown by DOM containment (a ref), not by element ids; closing a multi select clears its search. `multi_static_select` is a disclosure: a named trigger with `aria-expanded` (no `aria-haspopup`), a tabbable search field and the popup (`role="group"`) after the trigger in DOM order. Option, group and selected labels render with `PlainText` (literal text and emoji, never mrkdwn, so no link inside an option). Multi options are native checkboxes (Enter also toggles); Escape inside its popup moves focus back to the trigger; an outside click does not move focus.

`static_select` copies Slack's web client, measured on real messages on 2026-12-22. It is a combobox with a listbox: with search the control is an `<input>`, without it a `div role="combobox"` whose placeholder reads `--Like this--`. Focus stays on the control and `aria-activedescendant` names the highlighted row. Search matches the start of any word; the first match carries an "Enter" hint that the first Down turns into the highlight; Escape keeps the query; emptying the query drops the choice (local and modal state only, `onAction` has no empty selection to report). Without search, letters jump to the first label at or after what was typed. Tab picks the highlighted row in both. The menu is 322px wide, overlaps the control by 4px and opens upwards when there is no room below. Colours are the `select` tokens in `tailwind.config.js`. Tests: `test/modal_and_actions.test.mjs`.

---

## Chapter 8 — Rendering pipeline

### 8.1 Dispatcher flow

```
Message → GlobalProvider → for each block:
  BlockWrapper → getBlockComponent(block) → one of the blocks/*.tsx files
  Blocks that contain elements call getElementComponent(element)
  Text objects go through text_object.tsx (§8.4)
```

### 8.2 Markdown parser

Folder: `src/utils/markdown_parser/`. Built on `@yozora/core-parser`. `parsers.ts` holds two configurations, and each mounts only the syntax Slack itself supports, so the rest shows as typed and stays out of the bundle:

- `createMrkdwnParser` (used by `parser.tsx`): quotes, code, links, emphasis and the six Slack tokenizers below. No headings, lists, tables, rules, images or indented code. Only `&amp;`, `&lt;` and `&gt;` are decoded.
- `createMarkdownBlockParser` (used by `markdown_block_parser.ts`): standard markdown plus Slack's mentions and emoji. Every HTML entity in `html_entities.ts` (§10.1) is decoded.

Don't go back to `@yozora/parser`: it also claims math, admonitions, `import` lines and footnotes, which made that text disappear.

`mrkdwn` text is converted before it is parsed:

| Syntax         | Conversion                   |
| -------------- | ---------------------------- |
| `*text*`       | → `**text**` (bold)          |
| `_text_`       | italic                       |
| `~text~`       | → `~~text~~` (strikethrough) |
| `` `code` ``   | inline code                  |
| `<url\|label>` | → `[label](url)`             |

Custom tokenizers (each has its own folder with `match.ts`, `parse.ts`, `tokenizer.ts`, `types.ts`):

- `slack_user_mention` — `<@U123>` / `<@U123|name>`
- `slack_channel_mention` — `<#C123>` / `<#C123|name>`
- `slack_user_group_mention` — `<!subteam^G123>` / `<!subteam^G123|@name>`
- `slack_broadcast` — `<!channel>`, `<!here>`, `<!everyone>`. `mrkdwn` text has them as `@here` by then; a markdown block matches the escaped form only, since Slack leaves a bare `@here` there as text
- `slack_date` — `<!date^ts^format|fallback>`. Rendered by `sub_elements/slack_date.tsx`, which rich_text `date` elements share. Text comes from `src/utils/slack_date_format.ts`, worded from real Slack. Until mounted (`useMounted`) it is absolute and in UTC, so server HTML hydrates in any time zone; then it switches to the viewer's zone and clock
- `slack_emoji` — `:emoji_name:` including skin-tone variants, which reach `hooks.emoji` as `{ name, skin_tone }`

Output is `ReactNode` via the `elements/` and `sub_elements/` folders (Blockquote, Code, Paragraph + Delete, Emphasis, InlineCode, Link, Strong, Text, HTML, SlackUserMention, etc.).

### 8.3 Emoji parser

Folder: `src/utils/emojis/`. `parser.ts` + `list.ts`. `list.ts` is one string, a line per emoji (`👍 +1 thumbsup`), which compresses far better than an object and is read into a map on first use. Skin tones (2–6) are applied by rule rather than listed. An unknown name shows as `:name:`, like in Slack.

### 8.4 Composition objects

Folder: `src/components/composition_objects/`.

- `text_object.tsx` — renders `TextObject`. For `mrkdwn` runs through the markdown parser above and applies `hooks.link` to any `<a>`.
- `text_object.tsx` also exports `PlainText` — a `plain_text` object rendered literally with only `:emoji:` shortcodes resolved (via `SlackEmoji`, so `hooks.emoji` applies; skipped when `emoji: false`). Used for input labels and modal title/buttons. Note that `TextObject` itself still runs `plain_text` through the mrkdwn parser.
- `confirm_dialog.tsx` — modal overlay for `ConfirmDialogObject`; click-outside cancels; supports `primary` (green) / `danger` (red) styles; full dark mode.

---

## Chapter 9 — Styling

### 9.1 Tailwind scope

`tailwind.config.js` sets `important: "#slack_blocks_to_jsx"` so every utility is compiled as `#slack_blocks_to_jsx .class { … !important }`. This guarantees styles win against arbitrary host-app CSS without polluting it.

Theme extensions include Slack-accurate grays, blacks, blues, greens, reds, broadcast colors — all with dark-mode variants. Font sizes: `small: 13px`, `base: 15px`, `header: 18px`. Tailwind scans `./src/**/*.{js,ts,jsx,tsx,mdx}`.

Don't centre with `translate-*` utilities. Host apps on Tailwind v4 emit their own `.-translate-y-1/2` rule using the `translate` property, which stacks on this library's v3 `transform` and moves the element twice. Use `inset-y-0` with `flex items-center` (or `my-auto` for fixed-height elements) instead. Tests: `test/input_centering.test.mjs`.

### 9.2 Dark mode

`darkMode: ["selector", '[data-theme="dark"]']`. Toggled at runtime via the `theme` prop on `Message` which writes `data-theme="dark"` on the outer wrapper.

### 9.3 CSS build pipeline

`postcss.config.js` pipeline (in order):

1. `postcss-nesting`
2. `tailwindcss`
3. `autoprefixer`
4. `cssnano`

Input: `src/style.css`. Output: `dist/style.css` (~40 KB).

---

## Chapter 10 — Build & distribution

### 10.1 tsup config

`tsup.config.ts` compiles `src/index.ts` to CJS + ESM, generates `.d.ts`, and minifies. `html_entities.ts` is an esbuild plugin that cuts the parser's 2,125 HTML entities down to HTML 4's and the common HTML 5 ones (14 KB gzipped); add a name there if one is missing. It fails the build if the table moves.

The whole library is 104 KB gzipped without React (1.11.x was 215 KB with its dependencies).

### 10.2 tsconfig

- `target: ES2016`, `module: CommonJS`, `jsx: react-jsx`
- `strict: true`, `noUncheckedIndexedAccess: true`, `skipLibCheck: true`
- `noEmit: true` (tsup emits)

### 10.3 Scripts

| Script                      | What it does                               |
| --------------------------- | ------------------------------------------ |
| `build`                     | tsup build + `build:css`                   |
| `build:css`                 | PostCSS `src/style.css` → `dist/style.css` |
| `dev`                       | tsup watch                                 |
| `dev:css`                   | PostCSS watch                              |
| `lint`                      | `tsc --noEmit`                             |
| `test`                      | `node --test` over `test/**/*.test.mjs` against the built `dist/` (run `build` first); interaction tests mount into `happy-dom` |
| `release`                   | `node scripts/release.mjs` (see Ch. 11)    |
| `release:dry`               | Preview a release; changes nothing         |
| `release:beta`              | Publish next `beta` prerelease (tag: beta) |
| `release:alpha`             | Publish next `alpha` prerelease (tag: alpha) |

### 10.4 dist/ output

| File                         | Size    | Purpose                  |
| ---------------------------- | ------- | ------------------------ |
| `index.js`                   | ~556 KB | CJS bundle (minified)    |
| `index.mjs`                  | ~552 KB | ESM bundle (minified)    |
| `index.d.ts` / `index.d.mts` | ~82 KB  | TS declarations          |
| `style.css`                  | ~40 KB  | Compiled Tailwind bundle |

### 10.5 npm publish hygiene

`.npmignore` excludes: `.github`, `scripts`, `RELEASING.md`, `node_modules`, `src`, `.env`, `.prettierrc`, `CHANGELOG.md`, `pnpm-lock.yaml`, `tailwind.config.js`, `tsconfig.json`, `.DS_Store`, `postcss.config.js`.

`.npmrc`: `auto-install-peers=true`.

`package.json` `exports`: `main` (CJS), `module` (ESM), `types`.

---

## Chapter 11 — Release process

Releasing is a single local command: **`pnpm release`** (see `RELEASING.md`). It is driven by
`scripts/release.mjs` — a dependency-free Node script that, in order:

1. **Pre-flight checks** — clean working tree, on `main`, not behind `origin/main`, and authenticated
   to both npm (`npm whoami`) and GitHub (`gh auth status`).
2. **Lint / typecheck** (`pnpm run lint`) and **build** (`pnpm run build`).
3. **Bumps the version** in `package.json` (interactive patch/minor/major/custom, or passed as an arg).
4. **Commits** (`chore: release vX.Y.Z`) and **tags** (`vX.Y.Z`).
5. **Publishes to npm** (`pnpm publish --no-git-checks --tag <dist-tag>`).
6. **Pushes** the commit + tag, then **creates a GitHub release** via `gh release create --generate-notes`.

`pnpm release:dry` previews the whole thing (runs checks + build, mutates nothing).

**Prereleases (beta / alpha):** `pnpm release:beta` / `pnpm release:alpha` cut the next prerelease
(`1.0.4` → `1.0.5-beta.0` → `-beta.1` …). Each publishes under its own npm dist-tag (`beta`, `alpha`,
`rc`…) so it never becomes `latest`, and is flagged as a pre-release on GitHub — testers opt in with
`npm install slack-blocks-to-jsx@beta`. Bump types `prepatch`/`preminor`/`premajor`/`prerelease` plus
`--preid=<id>` give finer control; a normal `pnpm release patch` on a prerelease graduates it to stable
(`1.0.5-beta.2` → `1.0.5`). The version maths mirror semver's `inc`. See `RELEASING.md`.

The old Changesets flow (`pnpm changeset` + the `publish.yml` "Version Packages" bot) has been removed
in favour of this. CI (`.github/workflows/main.yml`) still runs lint + build on every push/PR, but no
longer publishes — releasing is now a deliberate local action. There is no `CHANGELOG.md`; release notes
are auto-generated from merged PRs/commits on each GitHub release.

**PR preview releases:** `.github/workflows/preview.yml` publishes every PR (and `main`) to
[pkg.pr.new](https://github.com/stackblitz-labs/pkg.pr.new) so reviewers can `npm install`
a branch (`https://pkg.pr.new/slack-blocks-to-jsx@<commit-or-PR>`) without it ever hitting the
real npm package. It needs no npm token, works for fork PRs, and re-publishes + updates the PR
comment on every new commit. Requires the pkg.pr.new GitHub App installed on the repo. These
previews are distinct from intentional `pnpm release:beta` prereleases (which do go to npm).

`RELEASE_NOTES.md` tells the story of v1.0.1 — the "full Block Kit parity" release — after 80+ iterative releases. Major breaking changes from that version:

- `react-markdown` + `remark-gfm` externalized (host apps must transpile them in Next.js).
- Actions block now routes **all** element types; previously silently dropped unsupported ones.
- Input block accepts all input element types; previously only `plain_text_input` and `checkboxes`.

New in 1.0.1: Context Actions, Markdown, Plan, Task Card blocks; 22 new interactive elements; confirm dialogs everywhere; dark mode via `data-theme`; GFM markdown; Slack-hosted files for images; `expand` on section.

Current version at time of writing: **1.0.3**.

---

## Chapter 12 — Test fixtures

Folder: `test-blocks/`. Used as manual/visual test inputs. Each file is a complete `blocks[]` payload.

| File                                      | Covers                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `00-all-blocks-part1.json` / `part2.json` | Kitchen-sink of every block type                                                           |
| `01-rich-text-nested.json`                | Nested rich text formatting                                                                |
| `02-actions-confirm-dialogs.json`         | Actions + confirm modals                                                                   |
| `03-all-input-types.json`                 | All input elements                                                                         |
| `04-option-groups-multi-selects.json`     | Option groups + multi-selects                                                              |
| `05-markdown-block.json`                  | GFM markdown (tables, code, task lists)                                                    |
| `06-plan-task-cards.json`                 | Plan + task card statuses                                                                  |
| `07-context-actions-feedback.json`        | Feedback buttons                                                                           |
| `08-table-image-video.json`               | Table + image + video                                                                      |
| `09-pr-review-workflow.json`              | Workflow buttons                                                                           |
| `10-kitchen-sink.json`                    | Large combined payload                                                                     |
| `11-alert-card-carousel.json`             | All 5 alert levels, card (hero + icon + actions), standalone card, 3-card pricing carousel |
| `slack-safe-part1.json`                   | Compatibility fixture                                                                      |

---

## Chapter 13 — Complete file tree

```
slack blocks to jsx library/
├── .github/
├── scripts/
│   └── release.mjs                       # One-command release (see Ch. 11)
├── dist/
│   ├── index.js  index.mjs  index.d.ts  index.d.mts  style.css
├── src/
│   ├── index.ts                          # Public exports
│   ├── message.tsx                       # <Message> (entry)
│   ├── modal.tsx                         # <Modal> (§3.6)
│   ├── block_list.tsx                    # BlockList + useActiveTheme, shared by Message/Modal
│   ├── header.tsx                        # App header subcomponent
│   ├── block_wrapper.tsx                 # Per-block wrapper
│   ├── style.css                         # Tailwind source
│   ├── components/
│   │   ├── index.tsx                     # getBlockComponent / getElementComponent
│   │   ├── blocks/
│   │   │   ├── section.tsx  divider.tsx  image.tsx  context.tsx
│   │   │   ├── header.tsx   actions.tsx  input.tsx   video.tsx
│   │   │   ├── file.tsx     table.tsx    markdown_block.tsx
│   │   │   ├── data_table.tsx
│   │   │   ├── layout.tsx   auth_provider.tsx
│   │   │   ├── plan.tsx     task_card.tsx  context_actions.tsx
│   │   │   ├── question.tsx
│   │   │   ├── alert.tsx    card.tsx     carousel.tsx     (new in v1.1.0)
│   │   │   └── rich_text/
│   │   │       ├── rich_text.tsx
│   │   │       ├── rich_text_section.tsx
│   │   │       ├── rich_text_list_wrapper.tsx
│   │   │       ├── rich_text_section_color.tsx
│   │   │       ├── rich_text_section_emoji.tsx
│   │   │       ├── rich_text_section_link.tsx
│   │   │       ├── rich_text_section_user.tsx
│   │   │       ├── rich_text_section_usergroup.tsx
│   │   │       ├── rich_text_section_channel.tsx
│   │   │       └── rich_text_section_broadcast.tsx
│   │   ├── elements/                     # 28 *_element.tsx files (see Ch. 5)
│   │   └── composition_objects/
│   │       ├── text_object.tsx
│   │       └── confirm_dialog.tsx
│   ├── store/
│   │   └── useGlobalContext.tsx          # GlobalProvider + useGlobalData
│   ├── types/
│   │   ├── layout.ts  elements.ts  objects.ts  rich_text_element.ts
│   └── utils/
│       ├── date.ts
│       ├── is_accessory_stacked.ts
│       ├── merge_classes.ts
│       ├── numbers.ts  slack_date_format.ts  use_mounted.ts
│       ├── safe_url.ts                   # URL scheme allowlist + UrlTransform types (see §7.4)
│       ├── sanitize_for_slack.ts
│       ├── use_resettable_state.ts       # state that resets when its initial value changes (§7.5)
│       ├── emojis/{parser.ts, list.ts}
│       └── markdown_parser/
│           ├── parser.tsx   types.ts
│           ├── parsers.ts                # the mrkdwn and markdown block configurations (§8.2)
│           ├── markdown_block_parser.ts
│           ├── elements/{blockquote.tsx, code.tsx, paragraph.tsx}
│           ├── sub_elements/
│           │   ├── delete.tsx  emphasis.tsx  html.tsx  inline_code.tsx
│           │   ├── link.tsx  slack_broadcast.tsx  slack_channel_mention.tsx
│           │   ├── slack_date.tsx  slack_emoji.tsx
│           │   ├── slack_user_group_mention.tsx  slack_user_mention.tsx
│           │   ├── strong.tsx  text.tsx
│           └── tokenizers/
│               ├── slack_user_mention/
│               ├── slack_channel_mention/
│               ├── slack_user_group_mention/
│               ├── slack_broadcast/
│               ├── slack_date/
│               └── slack_emoji/
├── test/                                 # node --test suite, runs against dist/ (see §10.3)
│   ├── container.test.mjs  data_visualization.test.mjs  markdown_emoji.test.mjs
│   ├── rich_text_list.test.mjs  rich_text_section.test.mjs  url_safety.test.mjs
│   ├── modal_and_actions.test.mjs  markdown_like_slack.test.mjs
├── test-blocks/                          # JSON fixtures (see Ch. 12, gitignored)
├── playground/                           # Contributor preview app (see Ch. 15, not in npm)
│   ├── package.json  vite.config.ts  tsconfig.json  tsconfig.node.json
│   ├── tailwind.config.cjs  postcss.config.js  index.html  README.md
│   └── src/
│       ├── main.tsx  App.tsx  fixtures.ts  index.css
├── package.json  tsconfig.json  tsup.config.ts
├── tailwind.config.js  postcss.config.js  .prettierrc
├── readme.md  RELEASING.md  KNOWLEDGE_BASE.md
├── .npmignore  .npmrc  .env  .gitignore
└── pnpm-lock.yaml
```

---

## Chapter 14 — Architectural conventions

Rules worth knowing before making changes:

1. **File naming:** snake_case for all files in `src/` (`section.tsx`, `button_element.tsx`).
2. **Dispatcher pattern:** never `switch` on `block.type` inside a block component. Always let `components/index.tsx` route. Returning `null` for unsupported types is intentional — it means forward-compat without crashes.
3. **Tailwind scope:** every visible component must render inside the `#slack_blocks_to_jsx` wrapper — otherwise `important` selectors don't match.
4. **Dark mode:** use Tailwind `dark:` variants. Don't read `theme` prop directly in components; rely on the `data-theme` attribute and CSS.
5. **Mentions:** never render raw `<@U123>` in components. Use the markdown parser so tokenizers and `hooks` fire.
6. **Hooks over forking:** anything that needs host-app integration (routing, avatars, emoji catalog) should be exposed via the `hooks` prop, not hardcoded.
7. **No runtime dependencies:** `dist/` imports only React. Compile anything new in, and check what it adds to the bundle first.
8. **Accessibility:** preserve the `accessibility_label` prop on buttons; use semantic tags (button, a, input) — this mirrors Slack's own a11y posture.
9. **Type-first:** every block/element addition requires a matching interface in `src/types/` before the component lands.
10. **Releasing:** versioning + publishing is a single local command, `pnpm release` (see Ch. 11 / `RELEASING.md`). No changeset files are needed.
11. **URL sinks:** never write a block URL straight into `href`/`src`. Call `urlTransform(url, kind)` from `useGlobalData()` with the right `kind` (§7.4), and don't hand an unfiltered URL to a hook either.

---

## Chapter 15 — Playground

### 15.1 What it is

A tiny Vite + React app that lives in `playground/` at the repo root. It imports the library from source (`../src/index.ts`) via a Vite alias, so any edit under `src/` — components, types, styles — hot-reloads instantly in the preview pane without running `tsup` or `postcss` by hand.

The playground is **for contributors**. It is committed to git (so anyone who clones the repo can run it) but it is **excluded from the published npm tarball** (see §15.5).

### 15.2 Folder layout

```
playground/
├── package.json          # isolated deps (react 18, vite 5, tailwind 3)
├── vite.config.ts        # aliases "slack-blocks-to-jsx" → ../src/index.ts
├── tsconfig.json         # paths → ../src/index.ts (editor go-to-def works)
├── tsconfig.node.json    # vite.config's own tsconfig
├── tailwind.config.cjs   # re-exports ../tailwind.config.js, extends content
├── postcss.config.js     # mirrors library pipeline minus cssnano
├── index.html
├── .gitignore            # node_modules, dist, .vite
├── README.md
└── src/
    ├── main.tsx          # React 18 createRoot entry
    ├── App.tsx           # sidebar + JSON editor + preview + theme toggle
    ├── index.css         # @imports ../../src/style.css + plain-CSS chrome
    └── fixtures.ts       # inline sample block payloads
```

### 15.3 How HMR works

The Vite alias `"slack-blocks-to-jsx" → ../src/index.ts` means the playground never touches `dist/`. Editing `src/components/blocks/alert.tsx` triggers Vite's React Fast Refresh; editing `src/style.css` or `tailwind.config.js` triggers a CSS reload because `src/index.css` uses `@import "../../src/style.css"` and the playground's PostCSS pipeline runs the same Tailwind + nesting + autoprefixer chain the library ships with.

Fixtures are kept inline in `playground/src/fixtures.ts` instead of reading from `../test-blocks/` because `test-blocks/` is gitignored and therefore absent from fresh clones.

### 15.4 Running it

From the library root:

```bash
pnpm playground:install    # one-time, installs the playground's deps
pnpm playground            # starts Vite dev server on http://localhost:5173
```

There is also `pnpm playground:build` for a production build of the playground (useful if you ever want to deploy it as a demo page).

### 15.5 How it is excluded from npm

Three guards keep the playground out of the published package:

1. `.npmignore` lists `playground/`, so `npm publish` skips the folder entirely.
2. The playground has its own `package.json` with its own `node_modules`, so its deps never leak into the library's dep graph.
3. The library's build (`tsup`) only reads `src/`; it never resolves anything under `playground/`.

Verify with `npm pack --dry-run` after any change — the tarball file list should never contain a `playground/` entry.

### 15.6 Adding a new fixture

Open `playground/src/fixtures.ts` and append a new entry to the `FIXTURES` array:

```ts
{
  id: "my-new-block",
  label: "My new block",
  blocks: [
    { type: "my_new_block", /* … */ },
  ],
}
```

Add `view: { title, submit?, close? }` (plain_text objects) to preview the blocks inside `<Modal>` instead of `<Message>`; the preview then logs every `hooks.onAction` payload, `onSubmit` and `onClose` below the modal (see the `survey-modal` fixture). The sidebar picks it up automatically on next HMR. Keep fixtures small (≤ 10 blocks) — the goal is "open the playground and immediately see how this block renders", not full regression coverage.

---

## Chapter 16 — Change log of this doc

| Date       | Author        | Note                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-04-17 | Claude + Mash | Initial knowledge base created from full source walkthrough at v1.0.3.                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-04-17 | Claude + Mash | Added Ch. 0 — How to use this knowledge base (usage, reading strategy, update triggers, update procedure, style rules, ownership).                                                                                                                                                                                                                                                                                                             |
| 2026-04-17 | Claude + Mash | v1.1.0 release prep: added three new blocks (`alert`, `card`, `carousel`) matching Slack's 2026-04-16 Block Kit launch. Ch. 4 block count 14 → 17 (new §4.6 "Status & rich-container blocks"). Ch. 6.1 type list updated with `AlertBlock`, `CardBlock`, `CarouselBlock`, `CardImage`, `AlertLevel`. Ch. 12 gained `11-alert-card-carousel.json` fixture. Ch. 13 file tree updated. Changeset: `.changeset/add-alert-card-carousel-blocks.md`. |
| 2026-04-17 | Claude + Mash | Added Ch. 15 — Playground. New `playground/` folder (Vite + React 18) that source-aliases `slack-blocks-to-jsx` to `../src/index.ts` for instant HMR. Committed to git, excluded from npm via `.npmignore`. Ch. 15 renumbered from change log → playground; change log moved to Ch. 16. Root `package.json` gained `playground`, `playground:install`, `playground:build` scripts. Ch. 13 file tree extended.                                  |
| 2026-09-03 | Claude + Stephen | Added a per-sink URL scheme allowlist. New `src/utils/safe_url.ts` (`safeUrl`, `UrlKind`, `UrlTransform`), a `urlTransform` prop on `Message` / `GlobalProvider` / `GlobalStore`, and every `href`/`src` sink routed through it. New §7.4, §3.1 exports, §3.2 props, §7.2 hook note, Ch. 13 tree (`safe_url.ts`, `test/`), Ch. 14 rule 11. Tests: `test/url_safety.test.mjs`. |
| 2026-06-06 | Claude + Mash | Replaced the Changesets release flow with a single local command `pnpm release` (`scripts/release.mjs`): checks → lint → build → bump → commit/tag → npm publish → push → GitHub release. Removed `.changeset/`, `@changesets/cli`, and `.github/workflows/publish.yml`; added `test`/`release`/`release:dry` scripts and `RELEASING.md`. Rewrote Ch. 11, updated §10.3/§10.5 scripts + hygiene, Ch. 13 file tree (`scripts/`), and Ch. 14 rule 10. Added first-class beta/alpha prereleases: `release:beta`/`release:alpha` scripts, `prepatch`/`preminor`/`premajor`/`prerelease` bump types + `--preid`, auto dist-tag per channel, prerelease graduation, and a "Trying a prerelease" section in `readme.md`. Added `.github/workflows/preview.yml` (pkg.pr.new) for automatic per-PR/per-commit preview installs (no npm token, fork-safe). |
| 2026-10-12 | Claude + Stephen | Added the `data_table` block: §4.4 row, §6.1 `DataTableBlock` and cell types, §10.3 `test` script (node:test + `happy-dom` for interaction tests), Ch. 13 file tree. |
| 2026-10-30 | Claude + Stephen | Added the `layout` and `auth_provider` blocks: §4.6.1, §6.1 `LayoutBlock`, `LayoutRow`, `LayoutItem` and `AuthProviderBlock`, Ch. 13 file tree. `sanitizeBlocksForSlack` recurses into layout items. |
| 2026-11-03 | Claude + Stephen | Select carets, input placeholders and carousel arrows now centre with `inset-y-0` + flex instead of `top-1/2 -translate-y-1/2`, which a Tailwind v4 host doubled. Date/time picker placeholders hide the native field text while empty. New §9.1 rule, `test/input_centering.test.mjs`. |
| 2026-11-11 | Claude + Stephen | `container` renders `rich_text_title` (in place of `title` when both are set) and shows a plain `title` verbatim. §4.6 gained a `container` row; `ContainerBlock.title` is now optional. |
| 2026-12-08 | Claude + Mash | Added `Modal` (§3.6, `src/modal.tsx`) and `hooks.onAction` (§7.5, `BlockAction`). `getElementComponent` takes the parent `block_id` (and input label); blocks are keyed by `block_id` via the new shared `src/block_list.tsx`; elements reset on new `initial_*` values (`use_resettable_state.ts`). Url buttons go through `urlTransform` and never open when `onAction` is set. Input block: plain-text label, `(optional)` marker, enter hint only for `dispatch_action`; `plain_text_input` honours `multiline`. `static_select` shows its choice and selects reliably. Playground `survey-modal` fixture (§15.6). Tests: `test/modal_and_actions.test.mjs`. |
| 2026-12-08 | Claude + Mash | Review fixes for `Modal`/`onAction` (§7.5): `hooks` prop is authoritative (removing `onAction` restores no-hook behaviour, `setHooks` dropped); instance-scoped radio/checkbox ids and radio names (`src/utils/use_instance_id.ts`); confirm honoured for radio and multi-select (`useConfirm`); action elements keyed by `action_id`; multi-select reconciles vanished options and `max_selected_items`; select keyboard/ARIA; search clears on pick/close; url buttons open with `noopener,noreferrer`; single-line text input swallows Enter. |
| 2026-12-08 | Claude + Mash | Second review round (§7.5): `useConfirm` stores intents and applies them with the current hooks/options/limit, dropping invalid ones, for every confirm-bearing element; pending confirms die with `confirm` or the element identity. Focus returns to the select trigger after a pick or Escape; selects are disclosures with native option buttons; search Enter swallowed. Radio/checkbox labels wrap inputs without ids; React 17 radio names are hydration-safe (`test/instance_id_react17.test.mjs`). Blank labels fall back to the placeholder for accessible names. IME Enter is not blocked. |
| 2026-12-08 | Claude + Mash | Third review round (§7.5): React 17 `useInstanceId` fallback has no module-global flag (staggered roots and client-first mounts hydrate cleanly; simulated, not real React 17). Confirm identities are structural JSON keys; a button's includes `value`. Select option/selected labels use `PlainText`. |
| 2026-12-08 | Claude + Mash | `Modal.onSubmit(state)` gets Slack's `view.state` via `useElementState` / `reportState` (§7.5); `view.submit_disabled`, `view.type`. `onAction` extended to email/url/number inputs, date/time/datetime pickers and overflow. Reported button/overflow `url` now passes `urlTransform` (rejected = omitted); overflow without `onAction` opens with `noopener,noreferrer`. |
| 2026-12-08 | Claude + Mash | 1.6.1 (§7.5): Modal state maps are null-prototype; overflow payloads carry only known option fields with the filtered url. Input/section elements keyed by `action_id`; `useResettableState` returns the new initial value in the reset render; `useElementState` returns `publish` (called before `onAction`); confirm honoured for overflow and date/time/datetime pickers; overflow uses containment + native buttons; datetime keeps the exact initial timestamp until edited; email/url/number/date/time reset on new initial values; `preventEnterSubmit` (utils) on every single-line input; `ConfirmDialog` is a labelled `alertdialog` that moves, traps (all tabbables) and restores focus, Escape/backdrop cancel. Button and confirm captions render with `PlainText`. Element state registers in a layout effect (useEffect on the server). card, data_table and auth_provider pass `block_id`. Message and Modal logos go through `urlTransform(logo, "image")`. Email/url/number/date/time/datetime inputs are named by the input block label, radio/checkbox fieldsets too. auth_provider icons go through `urlTransform(icon_url, "image")` (initial fallback). Static select closes and refocuses its trigger before a confirm opens. `plain_text_input` honours `focus_on_load`; selects focus their search field and checkboxes their first box on load. Checkboxes, radios and static selects prune options the host removed (they never come back selected). Datetime times in a DST gap have no timestamp. `ConfirmDialog` pulls focus back (document `focusin`) for its lifetime. Overflow payload text objects keep only declared fields. Shadow-DOM safe: outside-click checks use `isEventInside` (composedPath) and the dialog reads focus from its own root (`activeElementOf`), both in `src/utils/dom.ts`; the dialog's focusin guard also listens on its shadow root. `PlainText` decodes Slack's `&lt;`/`&gt;`/`&amp;` once (`decodeSlackText`, utils), and so do select search filters and every accessible name built from label, placeholder, group or modal title text. The dialog focuses its own cancel button (ref), has a client-side id from its first render (it never renders on the server), and its Tab cycle skips `tabIndex=-1`, disabled and hidden elements; Escape is `preventDefault`ed so a host `<dialog>` stays open. Outside-click and focus listeners attach to the element's `ownerDocument` (iframe previews). Date/time pickers fall back to their placeholder as accessible name. An open overflow/select popup consumes Escape (preventDefault + stopPropagation); a closed one leaves it to the host; Tab out of an open popup closes it. Checkbox/radio groups fall back to "Choose options"/"Choose an option" as group name. `withoutWrapper` never runs urlTransform on the (unrendered) logo. |
| 2026-12-09 | Claude + Mash | 1.6.2: confirm dialogs keep a per-document stack (WeakMap by `ownerDocument`): only the newest holds focus, closing hands focus to its opener or the dialog below; each overlay gets `z-index: 50 + n` so paint order matches focus order (ceiling: dialogs in different stacking contexts); the panel-sized CSS rule on `.slack_blocks_to_jsx__confirm_dialog` (which shrank the overlay to 400px) is gone. Video `iframeProps` is an allowlist (`SAFE_FRAME_PROPS` in video.tsx: presentation attributes, aria-/data-, function-valued `on*` handlers); `src`, `srcDoc` (any case), `dangerouslySetInnerHTML`, `ref` and anything else from block JSON are dropped. users_select uses containment (`isEventInside`, ownerDocument) instead of the shared fixed ids. Select/radio/checkbox payloads go through `knownOption` (utils: text, value, description; no url, no extras). `useInstanceId` no longer uses `React.useId` (repeats across independently hydrated roots): always a page-unique id after mount. Header time: server and first client render show UTC (blank when `time` is omitted, since the server clock differs), then the viewer's local time after mount (layout effect); `Message` no longer defaults `time` to `new Date()` itself. `GlobalProvider` reads users/channels/user_groups from `data` every render (no state copy, setters removed). Markdown keeps footnote ids/`data-footnote-*`/aria attributes with a `clobberPrefix` of instance id (after mount) + `useId` + length-prefixed block_id, so server output keeps blocks and messages apart, and in-page `#` links open in place. |
| 2026-12-21 | Claude + Stephen | Added the `question` block: §4.5 row, §6.1 `QuestionBlock` and its question, option and answer types, Ch. 13 file tree. |
| 2026-12-21 | Claude + Stephen | Added `subtext` to `CardBlock` (§4.6, §6.1) and `show_search_input` to `static_select`: `false` drops the search field and makes the whole control the trigger. Omitted still shows it; Slack flips its own default between 2027-01-13 and 2027-01-20. |
| 2026-12-22 | Claude + Stephen | Added `slack_icon` to `CardBlock` (§4.6, §6.1) and put card buttons in Slack's order, right-aligned. |
| 2026-12-22 | Claude + Stephen | Rebuilt both `static_select` controls from Slack's real rendering (§7.5): combobox and listbox with full keyboard support, Slack's sizes and colours in light and dark, word-start matching, type-to-jump. |
| 2026-12-22 | Claude + Stephen | Slack dates hydrate cleanly and read as in Slack (§8.2): UTC and absolute until mounted (new `src/utils/use_mounted.ts`, shared with the header), then viewer-local. Ordinals, year left out within 182 days, lower-case relative days, `{ago}` thresholds and unknown-token fallback in new `src/utils/slack_date_format.ts`. rich_text `date` honours `url` and `fallback`. Tests: `test/slack_date.test.mjs`. |
| 2026-12-22 | Claude + Stephen | Cut the bundle from 215 to 104 KB gzipped and dropped every runtime dependency: compact emoji table (§8.3), trimmed HTML entities (`html_entities.ts`, §10.1), and the markdown block drawn by the bundled parser instead of `react-markdown` (§4, §8.2). Both parsers now follow real Slack: unsupported syntax shows as typed instead of disappearing. Tests: `test/markdown_like_slack.test.mjs`. |
| 2026-12-28 | Claude + Stephen | `static_select` without `show_search_input` draws the plain control (§5.2), matching the default Slack finishes rolling out on 2027-01-20. Release only after that date. |
