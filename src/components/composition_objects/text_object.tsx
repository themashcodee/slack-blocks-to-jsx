import { useGlobalData } from "../../store";
import type { TextObject as TextObjectType } from "../../types";
import { decodeSlackText, markdown_parser } from "../../utils";
import { SlackEmoji } from "../../utils/markdown_parser/sub_elements/slack_emoji";

type TextObjectProps = {
  data: TextObjectType;
  className?: string;
};

export const TextObject = (props: TextObjectProps) => {
  const { type, text, verbatim = false } = props.data;
  const { className = "" } = props;
  const { channels, users, hooks } = useGlobalData();

  const parsed = text.replace(/&gt;/g, "> ").replace(/&lt;/g, "<");

  if (type === "plain_text")
    return (
      <div className={className + " dark:text-dark-text-primary"}>
        {markdown_parser(parsed, { markdown: false, verbatim, users, channels, hooks })}
      </div>
    );

  return (
    <div className={className + " dark:text-dark-text-primary"}>
      {markdown_parser(parsed, { markdown: true, verbatim, users, channels, hooks })}
    </div>
  );
};

// Same shortcode shape the mrkdwn emoji tokenizer accepts.
const EMOJI_SHORTCODE = /:([a-zA-Z0-9_\-+']+):/;

/**
 * Renders a `plain_text` object literally: no mrkdwn, mentions or links, only `:emoji:`
 * shortcodes (unless `emoji: false`). Used where Slack only allows plain_text, such as input
 * labels and modal titles. Slack's own escapes (`&lt;`, `&gt;`, `&amp;`) are decoded once, as
 * Slack shows them; the result is React text, never markup.
 */
export const PlainText = (props: { data: TextObjectType }) => {
  const { emoji } = props.data;
  const text = decodeSlackText(props.data.text);

  if (emoji === false) return <>{text}</>;

  // split() with a capture group puts the shortcode names at the odd indexes
  return (
    <>
      {text
        .split(EMOJI_SHORTCODE)
        .map((part, i) =>
          i % 2 ? <SlackEmoji key={i} element={{ type: "slack_emoji", value: part }} /> : part,
        )}
    </>
  );
};
