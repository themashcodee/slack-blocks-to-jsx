import { useGlobalData } from "../../../store";
import { parseEmojis } from "../../emojis";
import { SlackEmojiSubElement } from "../types";

type Props = {
  element: SlackEmojiSubElement;
};

export const SlackEmoji = (props: Props) => {
  const { element } = props;
  const { hooks } = useGlobalData();

  // `wave::skin-tone-3` reaches the hook as rich_text gives it: the name and its tone apart
  const [, name = element.value, tone] = /^(.+?)::skin-tone-([2-6])$/.exec(element.value) ?? [];
  const emoji = tone ? { name, skin_tone: Number(tone) as 2 | 3 | 4 | 5 | 6 } : { name };

  if (hooks.emoji)
    return (
      <span className="slack_emoji">
        {hooks.emoji(emoji, (emojiElement) => parseEmojis(emojiElement))}
      </span>
    );

  return <span className="slack_emoji">{parseEmojis(emoji)}</span>;
};
