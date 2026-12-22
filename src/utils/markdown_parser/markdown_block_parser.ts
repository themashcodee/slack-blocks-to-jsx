import type * as Ast from "@yozora/ast";
import { createMarkdownBlockParser } from "./parsers";
import type {
  SlackBroadcastSubElement,
  SlackChannelMentionSubElement,
  SlackEmojiSubElement,
  SlackUserGroupMentionSubElement,
  SlackUserMentionSubElement,
} from "./types";

/** Everything the `markdown` block's parser can produce. */
export type MarkdownBlockNode =
  | Ast.Blockquote
  | Ast.Break
  | Ast.Code
  | Ast.Definition
  | Ast.Delete
  | Ast.Emphasis
  | Ast.Heading
  | Ast.Html
  | Ast.Image
  | Ast.ImageReference
  | Ast.InlineCode
  | Ast.Link
  | Ast.LinkReference
  | Ast.List
  | Ast.ListItem
  | Ast.Paragraph
  | Ast.Strong
  | Ast.Table
  | Ast.Text
  | Ast.ThematicBreak
  | SlackBroadcastSubElement
  | SlackChannelMentionSubElement
  | SlackEmojiSubElement
  | SlackUserGroupMentionSubElement
  | SlackUserMentionSubElement;

export type MarkdownBlockDocument = {
  nodes: MarkdownBlockNode[];
  /** Url of each `[label]: url` definition, by identifier. */
  definitions: Map<string, string>;
};

let parser: ReturnType<typeof createMarkdownBlockParser> | undefined;

/** Parses the standard markdown of a `markdown` block. */
export const parseMarkdownBlock = (text: string): MarkdownBlockDocument => {
  parser ??= createMarkdownBlockParser();
  const nodes = parser.parse(text).children as MarkdownBlockNode[];

  const definitions = new Map<string, string>();
  // the first definition of a label wins, wherever it is nested
  const collect = (node: MarkdownBlockNode) => {
    if (node.type === "definition" && !definitions.has(node.identifier))
      definitions.set(node.identifier, node.url);
    if ("children" in node) (node.children as MarkdownBlockNode[]).forEach(collect);
  };
  nodes.forEach(collect);

  return { nodes, definitions };
};
