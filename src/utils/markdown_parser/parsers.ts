import { DefaultParser } from "@yozora/core-parser";
import { AutolinkTokenizer } from "@yozora/tokenizer-autolink";
import { AutolinkExtensionTokenizer } from "@yozora/tokenizer-autolink-extension";
import { BlockquoteTokenizer } from "@yozora/tokenizer-blockquote";
import { BreakTokenizer } from "@yozora/tokenizer-break";
import { DefinitionTokenizer } from "@yozora/tokenizer-definition";
import { DeleteTokenizer, deleteMatch } from "@yozora/tokenizer-delete";
import { EmphasisTokenizer } from "@yozora/tokenizer-emphasis";
import { FencedCodeTokenizer } from "@yozora/tokenizer-fenced-code";
import { HeadingTokenizer } from "@yozora/tokenizer-heading";
import { HtmlInlineTokenizer } from "@yozora/tokenizer-html-inline";
import { ImageTokenizer } from "@yozora/tokenizer-image";
import { ImageReferenceTokenizer } from "@yozora/tokenizer-image-reference";
import { IndentedCodeTokenizer } from "@yozora/tokenizer-indented-code";
import { InlineCodeTokenizer } from "@yozora/tokenizer-inline-code";
import { LinkTokenizer } from "@yozora/tokenizer-link";
import { LinkReferenceTokenizer } from "@yozora/tokenizer-link-reference";
import { ListTokenizer } from "@yozora/tokenizer-list";
import { ParagraphTokenizer } from "@yozora/tokenizer-paragraph";
import { SetextHeadingTokenizer } from "@yozora/tokenizer-setext-heading";
import { TableTokenizer } from "@yozora/tokenizer-table";
import { TextTokenizer } from "@yozora/tokenizer-text";
import { ThematicBreakTokenizer } from "@yozora/tokenizer-thematic-break";
import {
  SlackBroadcastTokenizer,
  SlackChannelMentionTokenizer,
  SlackDateTokenizer,
  SlackEmojiTokenizer,
  SlackUserGroupMentionTokenizer,
  SlackUserMentionTokenizer,
} from "./tokenizers";
import { ESCAPED_MENTIONS } from "./tokenizers/slack_broadcast/match";

// Each parser mounts only the syntax Slack itself gives meaning to; anything else stays as typed.
// Yozora's own preset would also claim math, admonitions, imports and footnotes, none of which
// Slack has, and add them to the bundle.

const createParser = () =>
  new DefaultParser({
    blockFallbackTokenizer: new ParagraphTokenizer(),
    inlineFallbackTokenizer: new TextTokenizer(),
  });

/** Slack `mrkdwn`: no headings, lists, tables, rules, images or indented code. */
export const createMrkdwnParser = () =>
  createParser()
    .useTokenizer(new BlockquoteTokenizer())
    .useTokenizer(new FencedCodeTokenizer())
    .useTokenizer(new HtmlInlineTokenizer())
    .useTokenizer(new InlineCodeTokenizer())
    .useTokenizer(new AutolinkTokenizer())
    .useTokenizer(new AutolinkExtensionTokenizer())
    .useTokenizer(new LinkTokenizer())
    .useTokenizer(new EmphasisTokenizer())
    .useTokenizer(new DeleteTokenizer())
    .useTokenizer(new SlackUserMentionTokenizer())
    .useTokenizer(new SlackChannelMentionTokenizer())
    .useTokenizer(new SlackUserGroupMentionTokenizer())
    .useTokenizer(new SlackBroadcastTokenizer())
    .useTokenizer(new SlackDateTokenizer())
    .useTokenizer(new SlackEmojiTokenizer());

/** `~~struck~~`, but not `~this~`: Slack's markdown block shows single tildes as typed. */
class DoubleTildeTokenizer extends DeleteTokenizer {
  override match: typeof deleteMatch = function (api) {
    const hooks = deleteMatch.call(this, api);
    return {
      ...hooks,
      isDelimiterPair: (opener, closer, internal_tokens) =>
        opener.thickness === 1 || !hooks.isDelimiterPair
          ? { paired: false, opener: true, closer: true }
          : hooks.isDelimiterPair(opener, closer, internal_tokens),
    };
  };
}

/** The `markdown` block: standard markdown, plus Slack's mentions and emoji. A bare `@here` is plain text. */
export const createMarkdownBlockParser = () =>
  createParser()
    .useTokenizer(new IndentedCodeTokenizer())
    .useTokenizer(new SetextHeadingTokenizer())
    .useTokenizer(new ThematicBreakTokenizer())
    .useTokenizer(new BlockquoteTokenizer())
    .useTokenizer(new ListTokenizer({ enableTaskListItem: true }))
    .useTokenizer(new HeadingTokenizer())
    .useTokenizer(new FencedCodeTokenizer())
    .useTokenizer(new DefinitionTokenizer())
    .useTokenizer(new TableTokenizer())
    .useTokenizer(new HtmlInlineTokenizer())
    .useTokenizer(new InlineCodeTokenizer())
    .useTokenizer(new AutolinkTokenizer())
    .useTokenizer(new AutolinkExtensionTokenizer())
    .useTokenizer(new BreakTokenizer())
    .useTokenizer(new ImageTokenizer())
    .useTokenizer(new ImageReferenceTokenizer())
    .useTokenizer(new LinkTokenizer())
    .useTokenizer(new LinkReferenceTokenizer())
    .useTokenizer(new EmphasisTokenizer())
    .useTokenizer(new DoubleTildeTokenizer())
    .useTokenizer(new SlackUserMentionTokenizer())
    .useTokenizer(new SlackChannelMentionTokenizer())
    .useTokenizer(new SlackUserGroupMentionTokenizer())
    .useTokenizer(new SlackBroadcastTokenizer({ targets: ESCAPED_MENTIONS }))
    .useTokenizer(new SlackEmojiTokenizer());
