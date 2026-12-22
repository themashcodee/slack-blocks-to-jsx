# Slack Blocks to JSX

[![npm version](https://img.shields.io/npm/v/slack-blocks-to-jsx)](https://www.npmjs.com/package/slack-blocks-to-jsx)

A React library that renders Slack Block Kit components as JSX with pixel-perfect styling. Full parity with Slack's Block Kit specification.

**[🎮 Live Playground](https://slack-block-to-jsx-playground.vercel.app/)** | **[📖 Blog Post](https://themashcodee.hashnode.dev/how-to-effortlessly-render-slack-blocks-in-react-with-slack-blocks-to-jsx)** | **[📦 NPM](https://www.npmjs.com/package/slack-blocks-to-jsx)**

<img width="1512" height="922" alt="Screenshot 2026-04-02 at 12 56 03 AM 1" src="https://github.com/user-attachments/assets/d48c399d-b311-4501-b8e9-9fb2ea40934b" />


## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Supported Blocks](#supported-blocks)
- [Supported Elements](#supported-elements)
- [Rich Text Support](#rich-text-support)
- [Dark Mode](#dark-mode)
- [Hooks API](#hooks-api)
- [Handling Interactions](#handling-interactions)
- [Modal](#modal)
- [Data Props](#automatic-mention-replacement)
- [URL Safety](#url-safety)
- [TypeScript](#typescript-support)
- [Theming & Customization](#theming--customization)
- [FAQ](#faq)
- [Contributing](#contributing)
- [Support](#support)
- [License](#license)

## Features

- **Full Block Kit parity** - Supports all Slack Block Kit block types, elements, and composition objects
- **Pixel-perfect rendering** - Matches Slack's native appearance
- **Dark mode** - Built-in dark mode via `data-theme="dark"` attribute
- **Rich text support** - Bold, italic, strikethrough, code, links, colors, and more
- **Standard markdown block** - Renders standard markdown (tables, task lists, code blocks) the way Slack does
- **Interactive elements** - Buttons, select menus, date/time pickers, radio buttons, checkboxes, overflow menus, and more
- **Confirm dialogs** - Built-in confirmation dialog support on interactive elements
- **Mentions** - User, channel, and usergroup mentions with custom rendering
- **Emoji support** - Full emoji rendering with skin tone variants
- **Date formatting** - Slack date syntax support
- **Custom hooks** - Override rendering for any element type
- **TypeScript first** - Full type exports for type safety
- **Themeable** - CSS class overrides for custom styling
- **React 17, 18, 19** - Compatible with all modern React versions

## Installation

```bash
npm install slack-blocks-to-jsx
```

Or using yarn:

```bash
yarn add slack-blocks-to-jsx
```

Or using pnpm:

```bash
pnpm add slack-blocks-to-jsx
```

### Trying a prerelease (beta / alpha)

New features are sometimes published as a `beta` (or `alpha`) before they land in the default
release, so you can test them early. Opt in with a dist-tag:

```bash
npm install slack-blocks-to-jsx@beta     # latest beta build
npm install slack-blocks-to-jsx@alpha    # latest alpha build
```

A plain `npm install slack-blocks-to-jsx` always gives you the stable `latest` version.

### Next.js / SSR Setup

No configuration is needed: the package has no dependencies besides React, and its components render on the server and hydrate in the browser.

If you added `react-markdown` and `remark-gfm` to `transpilePackages`, or set `esmExternals: "loose"`, for an earlier version, you can remove them.

## Quick Start

### 1. Import the styles

```tsx
import "slack-blocks-to-jsx/dist/style.css";
```

### 2. Use the Message component

```tsx
import { Message } from "slack-blocks-to-jsx";

const blocks = [
  {
    type: "section",
    text: {
      type: "mrkdwn",
      text: "Hello, *world*! :wave:",
    },
  },
];

function App() {
  return <Message blocks={blocks} name="My App" logo="/logo.png" time={new Date()} />;
}
```

### 3. Add type safety (optional)

```tsx
import type { Block } from "slack-blocks-to-jsx";

const blocks: Block[] = [
  // TypeScript will validate your blocks
];
```

## Supported Blocks

| Block Type         | Status  | Notes                                                        |
| ------------------ | ------- | ------------------------------------------------------------ |
| Section            | ✅ Full | Text, fields, accessories, `expand` property                 |
| Divider            | ✅ Full | Horizontal divider                                           |
| Image              | ✅ Full | Collapsible with alt text, `slack_file` support              |
| Context            | ✅ Full | Images and text elements                                     |
| Header             | ✅ Full | Large bold text with `level` (H1–H4) heading sizes           |
| Rich Text          | ✅ Full | Lists, quotes, preformatted, sections, color elements        |
| Video              | ✅ Full | Collapsible video embed                                      |
| Table              | ✅ Full | Rows, columns, alignment                                     |
| Data Table         | ✅ Full | Sortable, paginated rows; number and button (action) cells   |
| Actions            | ✅ Full | All interactive element types supported                      |
| Input              | ✅ Full | All input element types supported                            |
| File               | ✅ Full | Remote file display                                          |
| Context Actions    | ✅ Full | Feedback buttons and icon buttons                            |
| Markdown           | ✅ Full | Standard markdown with GFM (tables, task lists, code blocks) |
| Alert              | ✅ Full | Status banner with info / warning / error / success levels   |
| Card               | ✅ Full | Title, subtitle, body, subtext, image, icon or `slack_icon`, and action buttons |
| Carousel           | ✅ Full | Horizontally-scrollable gallery of up to 10 cards            |
| Container          | ✅ Full | Groups child blocks; title, icon, `width`, collapse/expand   |
| Layout             | ✅ Full | Up to 3 side-by-side blocks per row; widths, grid lines      |
| Auth Provider      | ✅ Full | Provider icon, name, connection state; Connect / overflow    |
| Plan               | ✅ Full | Sequential task display with status indicators               |
| Task Card          | ✅ Full | Individual task with title, details, output, sources, status |
| Data Visualization | ✅ Full | Line, bar, area, and pie charts; legend, axes, table & CSV   |

## Supported Elements

### Interactive Elements

| Element          | Status  | Notes                                               |
| ---------------- | ------- | --------------------------------------------------- |
| Button           | ✅ Full | Primary, danger, default styles with confirm dialog |
| Workflow Button  | ✅ Full | Triggers a workflow on click                        |
| Overflow Menu    | ✅ Full | Three-dot menu with options and confirm dialog      |
| Radio Buttons    | ✅ Full | Radio button group with initial selection           |
| Checkboxes       | ✅ Full | Multi-select with descriptions and confirm dialog   |
| Feedback Buttons | ✅ Full | Positive/negative sentiment buttons                 |
| Icon Button      | ✅ Full | Icon-based action button                            |

### Select Menus

| Element              | Status  | Notes                                                     |
| -------------------- | ------- | --------------------------------------------------------- |
| Static Select        | ✅ Full | Dropdown with option groups and confirm dialog, searchable unless `show_search_input` is `false` |
| External Select      | ✅ Full | External data source select                               |
| Users Select         | ✅ Full | User picker with search and confirm dialog                |
| Conversations Select | ✅ Full | Conversation picker                                       |
| Channels Select      | ✅ Full | Channel picker                                            |

### Multi-Select Menus

| Element                    | Status  | Notes                           |
| -------------------------- | ------- | ------------------------------- |
| Multi Static Select        | ✅ Full | Multi-select with option groups |
| Multi External Select      | ✅ Full | Multi-select with external data |
| Multi Users Select         | ✅ Full | Multi-user picker               |
| Multi Conversations Select | ✅ Full | Multi-conversation picker       |
| Multi Channels Select      | ✅ Full | Multi-channel picker            |

### Input Elements

| Element          | Status  | Notes                              |
| ---------------- | ------- | ---------------------------------- |
| Plain Text Input | ✅ Full | Single/multiline with validation   |
| Email Input      | ✅ Full | Email text input                   |
| URL Input        | ✅ Full | URL text input                     |
| Number Input     | ✅ Full | Numeric input with decimal support |
| Date Picker      | ✅ Full | Calendar date picker               |
| Time Picker      | ✅ Full | Time picker (HH:mm)                |
| DateTime Picker  | ✅ Full | Combined date and time picker      |
| File Input       | ✅ Full | File upload element                |
| Rich Text Input  | ✅ Full | Rich text editor                   |

### Display Elements

| Element    | Status  | Notes                                          |
| ---------- | ------- | ---------------------------------------------- |
| Image      | ✅ Full | Simple image display with `slack_file` support |
| URL Source | ✅ Full | Clickable URL reference for task cards         |

## Rich Text Support

The library fully supports Slack's rich text block with all formatting options.

### Text Styles

| Style         | Slack Syntax | Result           |
| ------------- | ------------ | ---------------- |
| Bold          | `*text*`     | **text**         |
| Italic        | `_text_`     | _text_           |
| Strikethrough | `~text~`     | ~~text~~         |
| Inline code   | `` `code` `` | `code`           |
| Highlight     | -            | Highlighted text |

### Block Elements

- **Lists** - Ordered (numeric, alpha, roman) and unordered with up to 8 levels of indentation, with `offset` support for starting at a specific number
- **Quotes** - Blockquote styling with left border
- **Preformatted** - Code blocks with monospace font and optional `language` syntax highlighting
- **Color** - Inline color swatch with hex value display

### Mentions & Special Syntax

| Type                | Syntax                                      | Description                  |
| ------------------- | ------------------------------------------- | ---------------------------- |
| User mention        | `<@U123456>`                                | Mentions a user              |
| Channel mention     | `<#C123456>`                                | Links to a channel           |
| Usergroup mention   | `<!subteam^S123456>`                        | Mentions a user group        |
| Broadcast @here     | `<!here>`                                   | Notifies active users        |
| Broadcast @channel  | `<!channel>`                                | Notifies all channel members |
| Broadcast @everyone | `<!everyone>`                               | Notifies everyone            |
| Link                | `<https://example.com\|Link Text>`          | Hyperlink with custom text   |
| Date                | `<!date^1234567890^{date_short}\|fallback>` | Formatted date               |

## Dark Mode

The library has built-in dark mode support. Use the `theme` prop on the `Message` component:

```tsx
<Message blocks={blocks} name="Bot" logo="/logo.png" theme="dark" />
```

If `theme` is not set, it automatically follows the system preference via `prefers-color-scheme`.

All components automatically adapt their colors, borders, and backgrounds for dark mode.

## Hooks API

Hooks allow you to customize how specific elements are rendered.

### Available Hooks

| Hook         | Parameters                                     | Description                          |
| ------------ | ---------------------------------------------- | ------------------------------------ |
| `user`       | `{ id, name, style }`                          | Custom user mention rendering        |
| `channel`    | `{ id, name, style }`                          | Custom channel mention rendering     |
| `usergroup`  | `{ id, name, style }`                          | Custom usergroup mention rendering   |
| `atHere`     | `style`                                        | Custom @here broadcast rendering     |
| `atChannel`  | `style`                                        | Custom @channel broadcast rendering  |
| `atEveryone` | `style`                                        | Custom @everyone broadcast rendering |
| `emoji`      | `data, defaultParser`                          | Custom emoji rendering               |
| `date`       | `{ timestamp, format, link, fallback }`        | Custom date rendering                |
| `link`       | `{ href, children, className, target?, rel? }` | Custom link/anchor rendering         |
| `onAction`   | `BlockAction`                                  | Called when the user interacts — see [Handling Interactions](#handling-interactions) |

### Examples

#### User Mention Hook

```tsx
<Message
  blocks={blocks}
  hooks={{
    user: ({ id, name, style }) => (
      <span className="user-mention" style={{ fontWeight: style?.bold ? "bold" : "normal" }}>
        @{name || id}
      </span>
    ),
  }}
/>
```

#### Channel Mention Hook

```tsx
<Message
  blocks={blocks}
  hooks={{
    channel: ({ id, name }) => <a href={`/channels/${id}`}>#{name || id}</a>,
  }}
/>
```

#### Emoji Hook

```tsx
<Message
  blocks={blocks}
  hooks={{
    emoji: (data, defaultParser) => {
      // Use custom emoji images or fall back to default
      if (data.name === "custom_emoji") {
        return <img src="/emojis/custom.png" alt={data.name} />;
      }
      return defaultParser(data);
    },
  }}
/>
```

#### Date Hook

```tsx
<Message
  blocks={blocks}
  hooks={{
    date: ({ timestamp, format, link, fallback }) => {
      const date = new Date(parseInt(timestamp) * 1000);
      return <time dateTime={date.toISOString()}>{fallback}</time>;
    },
  }}
/>
```

#### Broadcast Hooks

```tsx
<Message
  blocks={blocks}
  hooks={{
    atHere: (style) => <span className="broadcast">@here</span>,
    atChannel: (style) => <span className="broadcast">@channel</span>,
    atEveryone: (style) => <span className="broadcast">@everyone</span>,
  }}
/>
```

#### Link Hook

```tsx
<Message
  blocks={blocks}
  hooks={{
    link: ({ href, children, className, target, rel }) => (
      <a href={href} target={target} rel={rel} className={className}>
        {children}
      </a>
    ),
  }}
/>
```

The hook is only called with a URL that passed [`urlTransform`](#url-safety). A rejected URL (a `javascript:` link, say) skips the hook and renders as an inert `<a>` with no `href`.

## Handling Interactions

`hooks.onAction` tells you what the user clicked, picked or typed, using the field names of Slack's `block_actions` payload. Elements keep their own state as before; the hook just reports it, so you can rebuild the blocks (for example, show a follow-up question once an answer is picked).

```ts
type BlockAction = {
  type: string; // the element type, e.g. "radio_buttons"
  block_id: string | undefined; // the parent block's block_id
  action_id: string | undefined;
  value?: string; // button value, or the text/email/url/number input text
  selected_option?: OptionObject; // static_select, radio_buttons, overflow
  selected_options?: OptionObject[]; // multi_static_select, checkboxes (full selection)
  selected_date?: string; // datepicker, "YYYY-MM-DD"
  selected_time?: string; // timepicker, "HH:mm"
  selected_date_time?: number; // datetimepicker, unix seconds
  url?: string; // button / overflow option url, after urlTransform
};
```

| Element                                              | Fires on                                | Reports                           |
| ---------------------------------------------------- | --------------------------------------- | --------------------------------- |
| `button`                                             | click (after confirm)                   | `value`, `url`                    |
| `static_select`                                      | option picked (after confirm)           | `selected_option`                 |
| `radio_buttons`                                      | option picked (after confirm)           | `selected_option`                 |
| `multi_static_select`                                | option toggled (after confirm)          | `selected_options` (after change) |
| `checkboxes`                                         | box toggled (after confirm)             | `selected_options` (after change) |
| `plain_text_input`                                   | every change                            | `value`                           |
| `email_text_input`, `url_text_input`, `number_input` | every change                            | `value`                           |
| `datepicker` / `timepicker`                          | change (after confirm)                  | `selected_date` / `selected_time` |
| `datetimepicker`                                     | change (after confirm), both halves set | `selected_date_time`              |
| `overflow`                                           | option picked (after confirm)           | `selected_option`, `url`          |

An element with a `confirm` object changes nothing and reports nothing until the user confirms; cancelling keeps the previous selection. `hooks` is read on every render: replace or remove `onAction` and the next interaction uses the new value (or none), including a confirm dialog that is already open. If you rebuild the blocks while a dialog is open, the choice is applied against the new definition: it is dropped without a report when its option is gone or a lowered `max_selected_items` no longer allows it, and the dialog closes when you remove `confirm` or change the element's `initial_*` value (or a button's `url` or `value`).

`plain_text_input` has no Enter action. The "Please 'enter' to submit" line under an input with `dispatch_action` is Slack's visual hint only; Enter in a single-line input (or a select's search field) does nothing (it never submits a surrounding `<form>`; an IME's composition Enter is left alone), and `onAction` still reports every change.

Text inputs and selects are named by their input block's label, or by their placeholder when the label is blank (Slack surveys often use `" "` as the label).

```tsx
const [answers, setAnswers] = useState<Record<string, BlockAction>>({});

<Message
  blocks={buildBlocks(answers)}
  hooks={{ onAction: (a) => a.block_id && setAnswers((prev) => ({ ...prev, [a.block_id!]: a })) }}
/>;
```

**Navigation.** With `onAction` set, a button or overflow option with a `url` reports it and never opens it (also after a confirm dialog). The reported `url` is the [`urlTransform`](#url-safety) result for a `link`, and is omitted when that rejects it, so a `javascript:` URL never reaches your handler. Without `onAction`, the URL opens in a new tab, with no `window.opener` back to your page, only if it passes that same check.

This only intercepts buttons and overflow options. It is not an inert or sandboxed preview mode: rich text and mrkdwn links, images, video embeds and the rest still render their (filtered) URLs, and clicking a link still navigates.

**Block identity.** Blocks are keyed by `block_id` (position when absent), so give rebuilt blocks stable `block_id`s and an element's state follows its block when blocks are inserted or removed above it. Changing an element's `initial_option` / `initial_options` / `initial_value` resets its state to the new value. Inside `actions` and `context_actions` blocks, elements are keyed by `action_id` the same way. A `multi_static_select` drops picks whose option disappears or that exceed a lowered `max_selected_items`.

## Modal

`Modal` renders `view.blocks` inside Slack's modal chrome: app icon and title with an X, a scrolling body, and a footer with a close button plus a primary submit button when `view.submit` is set. It is a plain box inside the same themed `#slack_blocks_to_jsx` root, not a portal or overlay; position it yourself.

```tsx
import { Modal } from "slack-blocks-to-jsx";

<Modal
  view={{
    title: { type: "plain_text", text: "Weekly pulse" },
    submit: { type: "plain_text", text: "Submit" },
    close: { type: "plain_text", text: "Cancel" }, // default "Cancel"
    blocks,
  }}
  logo="/app-icon.png"
  hooks={{ onAction }}
  onSubmit={(state) => save(state.values)} // Slack's view.state
  onClose={() => {}} // header X and the close button
/>;
```

| Prop                                                     | Type                                    | Description                                         |
| -------------------------------------------------------- | --------------------------------------- | --------------------------------------------------- |
| `view`                                                   | `{ title, submit?, close?, blocks }`    | Slack view; `title`/`submit`/`close` are plain_text |
| `logo`                                                   | `string`                                | App icon left of the title                          |
| `onSubmit`                                               | `(state: ViewState) => void`            | Submit button; gets Slack's `view.state`            |
| `onClose`                                                | `() => void`                            | X and close button                                  |
| `theme`, `data`, `hooks`, `urlTransform`, `className`, `style` | same as [`Message`](#message-component-props) | `className`/`style` apply to the modal box   |

**Submitting.** `onSubmit` gets `{ values }` shaped like Slack's `view_submission` `view.state.values`: `values[block_id][action_id]` holds each element's current value, untouched initial values included, unset ones as `null` (or `[]` for multi-selects and checkboxes), e.g. `{ type: "static_select", selected_option: { ... } }`. It covers static and multi-static selects, radios, checkboxes, and text, email, url and number inputs, and date, time and datetime pickers; users, conversations, channels and external selects are not included. Slack generates missing ids; this library cannot, so give elements a `block_id` (on the block) and an `action_id` to have them included. `view.submit_disabled` disables the submit button. Required fields are not validated: check `values` yourself.

## Automatic Mention Replacement

Pass user, channel, and usergroup data to automatically resolve mentions:

```tsx
<Message
  blocks={blocks}
  data={{
    users: [
      { id: "U123456", name: "John Doe", avatar: "https://..." },
      { id: "U789012", name: "Jane Smith", avatar: "https://..." },
    ],
    channels: [
      { id: "C123456", name: "general" },
      { id: "C789012", name: "random" },
    ],
    user_groups: [{ id: "S123456", name: "Engineering Team", handle: "engineering" }],
  }}
/>
```

When a mention like `<@U123456>` appears in blocks, it will automatically display "John Doe" instead of the raw ID.

## URL Safety

Block payloads are untrusted input: anything that can post to a channel controls the URLs in them. Every URL the library writes into an `href` or `src` — rich text and mrkdwn links, task card sources, video titles and embeds, image blocks, card and container icons, context images, select-menu avatars — is filtered through a scheme allowlist first. The allowlist depends on where the URL is going:

| Kind    | Written to     | Allowed schemes                   |
| ------- | -------------- | --------------------------------- |
| `link`  | `<a href>`     | `http:`, `https:`, `mailto:`      |
| `image` | `<img src>`    | `http:`, `https:`, `data:image/*` |
| `frame` | `<iframe src>` | `http:`, `https:`                 |

Relative and scheme-relative URLs pass through untouched. Anything else (`javascript:`, `vbscript:`, `data:text/html`, `file:`, custom app schemes, …) is dropped: the element still renders, but without its `href`/`src`, so it is inert. Scheme matching is case-insensitive and ignores the leading whitespace and embedded tabs/newlines browsers ignore, so `" JavaScript:"` and `"java\nscript:"` are rejected too.

To allow more, pass your own `urlTransform`. It receives the raw URL and the kind of sink, and returns the URL to render or `undefined` to drop it. Wrap the exported default rather than replacing it:

```tsx
import { Message, safeUrl } from "slack-blocks-to-jsx";

<Message
  blocks={blocks}
  urlTransform={(url, kind) => {
    if (kind === "link" && url.startsWith("slack://")) return url; // deep links into Slack
    return safeUrl(url, kind);
  }}
/>;
```

Return `undefined` to drop a URL — never `""`, which React renders as a link to the current page. The `link` and `date` hooks only ever receive URLs that passed the transform.

## Message Component Props

| Prop                | Type                | Default   | Description                                                                    |
| ------------------- | ------------------- | --------- | ------------------------------------------------------------------------------ |
| `blocks`            | `Block[]`           | required  | Array of Slack block objects                                                   |
| `name`              | `string`            | required  | Name of the sender/app                                                         |
| `logo`              | `string`            | required  | URL of the logo to display                                                     |
| `time`              | `Date`              | -         | Timestamp for the message                                                      |
| `theme`             | `"light" \| "dark"` | system    | Theme mode. Falls back to system preference if not set                         |
| `className`         | `string`            | -         | Additional CSS classes                                                         |
| `style`             | `CSSProperties`     | -         | Inline styles                                                                  |
| `unstyled`          | `boolean`           | `false`   | Disable all included styles                                                    |
| `withoutWrapper`    | `boolean`           | `false`   | Render blocks without wrapper                                                  |
| `hooks`             | `Hooks`             | -         | Custom rendering hooks                                                         |
| `data`              | `Data`              | -         | Users, channels, usergroups data                                               |
| `urlTransform`      | `UrlTransform`      | `safeUrl` | Filters every `href`/`src` URL before render — see [URL Safety](#url-safety)   |
| `showBlockKitDebug` | `boolean`           | `false`   | Show Block Kit Builder link (custom properties are sanitized from the payload) |

## TypeScript Support

The library exports all types for full type safety:

```tsx
import type {
  // Main types
  Block,
  BlockAction, // hooks.onAction payload
  ViewState, // Modal onSubmit argument: { values: { [block_id]: { [action_id]: ElementState } } }
  ElementState,
  ModalProps,
  ModalView,

  // Block types
  SectionBlock,
  DividerBlock,
  ImageBlock,
  ContextBlock,
  ActionsBlock,
  HeaderBlock,
  InputBlock,
  RichTextBlock,
  VideoBlock,
  TableBlock,
  DataTableBlock,
  FileBlock,
  ContextActionsBlock,
  MarkdownBlock,
  PlanBlock,
  TaskCardBlock,
  AlertBlock,
  CardBlock,
  CarouselBlock,
  DataVisualizationBlock,
  LayoutBlock,
  AuthProviderBlock,
  QuestionBlock,

  // Element types
  ButtonElement,
  ImageElement,
  StaticSelectElement,
  ExternalSelectElement,
  UsersSelectElement,
  ConversationsSelectElement,
  ChannelsSelectElement,
  MultiStaticSelectElement,
  MultiExternalSelectElement,
  MultiUsersSelectElement,
  MultiConversationsSelectElement,
  MultiChannelsSelectElement,
  PlainTextInputElement,
  EmailInputElement,
  UrlTextInputElement,
  NumberInputElement,
  CheckboxesElement,
  RadioButtonsElement,
  DatePickerElement,
  TimePickerElement,
  DateTimePickerElement,
  OverflowMenuElement,
  FileInputElement,
  RichTextInputElement,
  WorkflowButtonElement,
  FeedbackButtonsElement,
  IconButtonElement,
  UrlSourceElement,

  // Rich text types
  RichTextSection,
  RichTextList,
  RichTextQuote,
  RichTextPreformatted,
  RichTextSectionColor,

  // Composition objects
  TextObject,
  ConfirmDialogObject,
  OptionObject,
  SlackFileObject,
  WorkflowObject,
  TriggerObject,

  // URL filtering (see URL Safety)
  UrlKind,
  UrlTransform,
} from "slack-blocks-to-jsx";
```

The default URL filter is exported as a value, `safeUrl`, so a custom `urlTransform` can extend it.

## Theming & Customization

### CSS Class Structure

The library uses a consistent BEM-like naming convention:

```
.slack_blocks_to_jsx                         /* Main wrapper */
├── .slack_blocks_to_jsx--header             /* Header section */
├── .slack_blocks_to_jsx--blocks             /* Blocks container */
│   └── .slack_blocks_to_jsx--block_wrapper  /* Each block wrapper */
│       └── .slack_blocks_to_jsx__[block]    /* Block-specific class */
```

### Block Classes

| Class                                   | Description           |
| --------------------------------------- | --------------------- |
| `.slack_blocks_to_jsx__divider`         | Divider block         |
| `.slack_blocks_to_jsx__section`         | Section block         |
| `.slack_blocks_to_jsx__image`           | Image block           |
| `.slack_blocks_to_jsx__context`         | Context block         |
| `.slack_blocks_to_jsx__actions`         | Actions block         |
| `.slack_blocks_to_jsx__input`           | Input block           |
| `.slack_blocks_to_jsx__header`          | Header block          |
| `.slack_blocks_to_jsx__rich_text`       | Rich text block       |
| `.slack_blocks_to_jsx__video`           | Video block           |
| `.slack_blocks_to_jsx__table`           | Table block           |
| `.slack_blocks_to_jsx__data_table`      | Data table block      |
| `.slack_blocks_to_jsx__layout`          | Layout block          |
| `.slack_blocks_to_jsx__auth_provider`   | Auth provider block   |
| `.slack_blocks_to_jsx__context_actions` | Context actions block |
| `.slack_blocks_to_jsx__markdown_block`  | Markdown block        |
| `.slack_blocks_to_jsx__plan`            | Plan block            |
| `.slack_blocks_to_jsx__task_card`       | Task card block       |
| `.slack_blocks_to_jsx__question`        | Question block        |

### Element Classes

| Class                                                      | Description             |
| ---------------------------------------------------------- | ----------------------- |
| `.slack_blocks_to_jsx__button_element`                     | Button element          |
| `.slack_blocks_to_jsx__workflow_button_element`            | Workflow button element |
| `.slack_blocks_to_jsx__overflow_menu_element`              | Overflow menu           |
| `.slack_blocks_to_jsx__radio_buttons_element`              | Radio button group      |
| `.slack_blocks_to_jsx__checkboxes_element`                 | Checkboxes group        |
| `.slack_blocks_to_jsx__date_picker_element`                | Date picker             |
| `.slack_blocks_to_jsx__time_picker_element`                | Time picker             |
| `.slack_blocks_to_jsx__datetime_picker_element`            | DateTime picker         |
| `.slack_blocks_to_jsx__plain_text_input_element`           | Plain text input        |
| `.slack_blocks_to_jsx__email_input_element`                | Email input             |
| `.slack_blocks_to_jsx__url_input_element`                  | URL input               |
| `.slack_blocks_to_jsx__number_input_element`               | Number input            |
| `.slack_blocks_to_jsx__file_input_element`                 | File input              |
| `.slack_blocks_to_jsx__rich_text_input_element`            | Rich text input         |
| `.slack_blocks_to_jsx__image_element`                      | Image element           |
| `.slack_blocks_to_jsx__users_select_element`               | Users select            |
| `.slack_blocks_to_jsx__channels_select_element`            | Channels select         |
| `.slack_blocks_to_jsx__conversations_select_element`       | Conversations select    |
| `.slack_blocks_to_jsx__external_select_element`            | External select         |
| `.slack_blocks_to_jsx__multi_static_select_element`        | Multi static select     |
| `.slack_blocks_to_jsx__multi_external_select_element`      | Multi external select   |
| `.slack_blocks_to_jsx__multi_users_select_element`         | Multi users select      |
| `.slack_blocks_to_jsx__multi_conversations_select_element` | Multi conversations     |
| `.slack_blocks_to_jsx__multi_channels_select_element`      | Multi channels select   |
| `.slack_blocks_to_jsx__feedback_buttons_element`           | Feedback buttons        |
| `.slack_blocks_to_jsx__icon_button_element`                | Icon button             |
| `.slack_blocks_to_jsx__url_source_element`                 | URL source              |
| `.slack_blocks_to_jsx__confirm_dialog`                     | Confirmation dialog     |

### Rich Text Element Classes

| Class                                                        | Description          |
| ------------------------------------------------------------ | -------------------- |
| `.slack_blocks_to_jsx__rich_text_section_element`            | Section element      |
| `.slack_blocks_to_jsx__rich_text_list_element`               | List element         |
| `.slack_blocks_to_jsx__rich_text_quote_element`              | Quote element        |
| `.slack_blocks_to_jsx__rich_text_preformatted_element`       | Preformatted element |
| `.slack_blocks_to_jsx__rich_text_section_element_text`       | Text element         |
| `.slack_blocks_to_jsx__rich_text_section_element_user`       | User mention         |
| `.slack_blocks_to_jsx__rich_text_section_element_channel`    | Channel mention      |
| `.slack_blocks_to_jsx__rich_text_section_element_user_group` | Usergroup mention    |
| `.slack_blocks_to_jsx__rich_text_section_element_broadcast`  | Broadcast mention    |
| `.slack_blocks_to_jsx__rich_text_section_element_link`       | Link element         |
| `.slack_blocks_to_jsx__rich_text_section_element_emoji`      | Emoji element        |
| `.slack_blocks_to_jsx__rich_text_section_element_date`       | Date element         |
| `.slack_blocks_to_jsx__rich_text_section_element_color`      | Color swatch element |

### Override Examples

```css
/* Custom link color */
.slack_blocks_to_jsx a {
  color: #1264a3;
}

/* Custom code block styling */
.slack_blocks_to_jsx__rich_text_preformatted_element {
  background: #1e1e1e;
  color: #d4d4d4;
}

/* Custom mention styling */
.slack_blocks_to_jsx__rich_text_section_element_user {
  background: #e8f5fa;
  padding: 0 4px;
  border-radius: 3px;
}

/* Custom quote styling */
.slack_blocks_to_jsx__rich_text_quote_element {
  border-left: 4px solid #1264a3;
  padding-left: 12px;
}
```

## Complete Example

```tsx
import { Message, Block } from "slack-blocks-to-jsx";
import "slack-blocks-to-jsx/dist/style.css";

const blocks: Block[] = [
  {
    type: "header",
    text: { type: "plain_text", text: "Welcome to the Team!" },
  },
  {
    type: "section",
    text: {
      type: "mrkdwn",
      text: "Hey <@U123>! Welcome to <#C456|general> :tada:",
    },
  },
  {
    type: "divider",
  },
  {
    type: "section",
    text: {
      type: "mrkdwn",
      text: "*Getting Started:*\n• Read the onboarding docs\n• Set up your development environment\n• Join the standup tomorrow",
    },
  },
  {
    type: "context",
    elements: [{ type: "mrkdwn", text: "Posted by *HR Bot* :robot_face:" }],
  },
];

function App() {
  return (
    <Message
      blocks={blocks}
      name="HR Bot"
      logo="/bot-logo.png"
      time={new Date()}
      data={{
        users: [{ id: "U123", name: "New Employee" }],
        channels: [{ id: "C456", name: "general" }],
      }}
      hooks={{
        user: ({ name }) => <strong className="text-blue-600">@{name}</strong>,
      }}
    />
  );
}

export default App;
```

## FAQ

### How do I render messages without the header?

Use the `withoutWrapper` prop:

```tsx
<Message blocks={blocks} withoutWrapper />
```

### How do I disable default styles?

Use the `unstyled` prop and provide your own CSS:

```tsx
<Message blocks={blocks} unstyled />
```

### How do I debug my blocks?

Enable the Block Kit Builder link:

```tsx
<Message blocks={blocks} showBlockKitDebug />
```

This adds a link to open your blocks in Slack's Block Kit Builder. Custom properties (like `people` on `users_select`, `iframeProps` on video, etc.) are automatically stripped from the payload so it passes Slack's validation.

### Why isn't my mention showing the user's name?

Make sure you're either:

1. Passing user data via the `data` prop, or
2. Handling it via the `user` hook

### Does this work with Next.js / SSR?

Yes! See the [Next.js / SSR Setup](#nextjs--ssr-setup) section above for the required config.

### Can I use this with Tailwind CSS?

Yes, the library uses Tailwind internally. You can extend or override styles using Tailwind classes or the provided CSS class names.

### What React versions are supported?

React 17, 18, and 19 are all supported. Radio buttons get their native group name right after they mount rather than in the server markup (not `useId`, which repeats across independently hydrated roots and would join their groups), so server-rendered and hydrated markup match, also when several roots hydrate at different times. The test suite covers this path by removing `useId` from React 18 (a simulation), not by running React 17 itself.

### How do I handle interactive elements like buttons?

Interactive elements (buttons, selects, checkboxes, etc.) render visually with built-in UI interactions like dropdowns, selection, and confirm dialogs. To react to them, pass `hooks.onAction` — see [Handling Interactions](#handling-interactions).

### How does the Markdown block differ from Rich Text?

The **Rich Text** block uses Slack's `mrkdwn` syntax (parsed internally). The **Markdown** block uses standard markdown (GitHub Flavored Markdown) and supports tables, task lists, code blocks, and more. Like Slack, it breaks the line at every newline, shows images as links, and leaves footnotes and HTML as typed. The Markdown block is designed for AI/LLM output in Slack.

## Contributing

The project is open-source and contributions are welcome! Here's how you can help:

1. **Report bugs** - [Open an issue](https://github.com/themashcodee/slack-blocks-to-jsx/issues)
2. **Request features** - Describe your use case in an issue
3. **Submit PRs** - Fork the repo and submit a pull request
4. **Improve docs** - Help make the documentation better

For feature requests or custom implementations, you can also reach out at codeemash@gmail.com.

## Support

Love this library? Consider supporting its development:

[![Buy Me a Coffee](https://github.com/user-attachments/assets/1c8e9f68-b33d-4132-b081-f255027580b6)](https://www.buymeacoffee.com/themashcodee)

## License

MIT License - see [LICENSE](./LICENSE.md) for details.
