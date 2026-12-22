export type RichTextBlockSubElement =
  | RichTextList
  | RichTextPreformatted
  | RichTextQuote
  | RichTextSection;

export type RichTextList = {
  type: "rich_text_list";
  style: "bullet" | "ordered";
  /**
   * The number of spaces to indent this block. It must be a number between 0 and 8.
   */
  indent?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  offset?: number;
  /**
   * 0 or 1 (default 0) - if 1, a border is drawn on the left side of the block.
   */
  border?: 0 | 1;
  elements: RichTextSection[];
};
export type RichTextPreformatted = {
  type: "rich_text_preformatted";
  elements: RichTextSectionElement[];
  /**
   * 0 or 1 (default 0) - if 1, a border is drawn on the left side of the block.
   */
  border?: 0 | 1;
  /**
   * Programming language for syntax highlighting (e.g., "python", "javascript", "json").
   */
  language?: string;
};
export type RichTextQuote = {
  type: "rich_text_quote";
  elements: RichTextSectionElement[];
  /**
   * 0 or 1 (default 0) - if 1, a border is drawn on the left side of the block.
   */
  border?: 0 | 1;
};
export type RichTextSection = {
  type: "rich_text_section";
  elements: RichTextSectionElement[];
};

export type RichTextBlockElement =
  | RichTextList
  | RichTextPreformatted
  | RichTextQuote
  | RichTextSection;

export type RichTextSectionElement =
  | RichTextSectionText
  | RichTextSectionChannel
  | RichTextSectionUser
  | RichTextSectionEmoji
  | RichTextSectionLink
  | RichTextSectionMessageMention
  | RichTextSectionUsergroup
  | RichTextSectionBroadcast
  | RichTextSectionDate
  | RichTextSectionColor
  | RichTextSectionTag
  | RichTextSectionCitation
  | RichTextSectionFile
  | RichTextSectionListRecord
  | RichTextSectionSalesforceDataField;

export type RichTextSectionDate = {
  type: "date";
  timestamp: number;
  format: string;
  url?: string;
  fallback?: string;
  style?: RichTextSectionElementStyleCode;
};

export type RichTextSectionText = {
  type: "text";
  text: string;
  style?: RichTextSectionElementStyleCode;
};
export type RichTextSectionChannel = {
  type: "channel";
  channel_id: string;
  style?: RichTextSectionElementStyle;
};
export type RichTextSectionUser = {
  type: "user";
  user_id: string;
  style?: RichTextSectionElementStyle;
};
export type RichTextSectionEmoji = {
  type: "emoji";
  /**
   * Name of the emoji, e.g. smiley, sparkles, grinning_face.
   */
  name: string;
  /**
   * hyphen-delineated list of Unicode code points
   * */
  unicode?: string;
  /**
   * included only for single-color skintone emojis (not compound emojis)
   * */
  skin_tone?: 1 | 2 | 3 | 4 | 5 | 6;
};
export type RichTextSectionLink = {
  type: "link";
  url: string;
  text?: string;
  unsafe?: boolean;
  style?: RichTextSectionElementStyleCode;
};

/**
 * A link to another Slack message, which Slack sends in place of a `link` when someone pastes a
 * message's permalink.
 */
export type RichTextSectionMessageMention = {
  type: "message_mention";
  /** The message's permalink. */
  url: string;
  /** Slack sets this to the permalink too. */
  text?: string;
  message_ts?: string;
  channel_id?: string;
  author_id?: string;
  style?: RichTextSectionElementStyleCode;
};

export type RichTextSectionUsergroup = {
  type: "usergroup";
  usergroup_id: string;
  style?: RichTextSectionElementStyle;
};

export type RichTextSectionBroadcast = {
  type: "broadcast";
  range: "channel" | "here" | "everyone";
  style?: RichTextSectionElementStyleCode;
};

export type RichTextSectionElementStyle = {
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
  highlight?: boolean;
  client_highlight?: boolean;
  unlink?: boolean;
};

export type RichTextSectionElementStyleCode = {
  code?: boolean;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
};

export type RichTextSectionColor = {
  type: "color";
  value: string;
  style?: RichTextSectionElementStyle;
};

export type RichTextSectionTagColor =
  | "gray"
  | "brown"
  | "purple"
  | "indigo"
  | "blue"
  | "green"
  | "yellow"
  | "orange"
  | "red";

/**
 * A colored label pill.
 * https://docs.slack.dev/reference/block-kit/block-elements/tag-element
 */
export type RichTextSectionTag = {
  type: "tag";
  text: string;
  /** Omitted: a neutral pill. */
  color?: RichTextSectionTagColor;
  style?: RichTextSectionElementStyle;
};

export type RichTextSectionCitationDetails =
  | { citation_type: "file"; file_id?: string; descriptor?: string }
  | { citation_type: "external"; app_name?: string; app_icon_url?: string }
  | { citation_type: "web"; display_name?: string; title?: string; snippet?: string }
  | { citation_type: "message"; channel?: string; message_ts?: string }
  | { citation_type: "memory"; memory_id?: string };

/**
 * A numbered marker linking to a source. Rendered as its `text` for now.
 * https://docs.slack.dev/reference/block-kit/block-elements/citation-element
 */
export type RichTextSectionCitation = {
  type: "citation";
  url: string;
  text: string;
  index?: number;
  details: RichTextSectionCitationDetails;
  from_llm?: boolean;
  is_slack_url?: boolean;
  style?: RichTextSectionElementStyle;
};

/**
 * A link to a Slack file. Rendered as its `text` (or "File") for now.
 * https://docs.slack.dev/reference/block-kit/block-elements/file-element
 */
export type RichTextSectionFile = {
  type: "file";
  file_id: string;
  text?: string;
  url?: string;
  is_skill_invocation?: boolean;
  style?: RichTextSectionElementStyle;
};

/**
 * A link to a Slack List record. Rendered as its `text` (or "List item") for now.
 * https://docs.slack.dev/reference/block-kit/block-elements/list-record-element
 */
export type RichTextSectionListRecord = {
  type: "list_record";
  file_id: string;
  record_id?: string;
  view_id?: string;
  text?: string;
  url?: string;
  style?: RichTextSectionElementStyle;
};

/**
 * A field from a Salesforce record. Slack resolves the value itself, so the payload has only
 * the field's label and API name. Rendered as the label for now.
 * https://docs.slack.dev/reference/block-kit/block-elements/salesforce-data-field-element
 */
export type RichTextSectionSalesforceDataField = {
  type: "salesforce_data_field";
  salesforce_record_id: string;
  salesforce_field_label?: string;
  salesforce_field_api_name?: string;
  salesforce_include_field_label?: boolean;
  style?: RichTextSectionElementStyle;
};
