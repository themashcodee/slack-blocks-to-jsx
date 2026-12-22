import { EMOJI_TABLE } from "./list";
import { RichTextSectionEmoji as RichTextSectionEmojiType } from "../../types";

type Emoji = Omit<RichTextSectionEmojiType, "type">;

/**
 * Convert a Unicode string to an emoji character
 * e.g. "1f9d1-1f3fc-200d-2764-fe0f-200d-1f9d1-1f3fe" => 🫱🏻‍🫲🏾
 * @param unicodeString - string of Unicode code points separated by hyphens
 * @returns the emoji character represented by the Unicode string
 */
function convertUnicodeStrToEmoji(unicodeString: string) {
  // convert the Unicode string to an array of code points (integers between 0 and 0x10FFFF, inclusive)
  const codePoints = unicodeString.split("-").map((point) => parseInt(point, 16));

  // convert the code points to an emoji character
  const emoji = String.fromCodePoint(...codePoints);
  return emoji;
}

let emoji_by_name: Map<string, string> | undefined;

// Built on first use, so that importing the library stays cheap.
const findEmoji = (name: string) => {
  if (!emoji_by_name) {
    emoji_by_name = new Map();
    for (const line of EMOJI_TABLE.trim().split("\n")) {
      const [emoji = "", ...names] = line.split(" ");
      for (const n of names) emoji_by_name.set(n, emoji);
    }
  }
  return emoji_by_name.get(name);
};

/** `skin-tone-2` to `skin-tone-6` are the Unicode modifiers U+1F3FB to U+1F3FF. */
const addSkinTone = (emoji: string, skin_tone: number) => {
  const [base = "", ...rest] = emoji;
  // the modifier takes the place of the variation selector, before any joined parts
  if (rest[0] === "\uFE0F") rest.shift();
  return base + String.fromCodePoint(0x1f3fb + skin_tone - 2) + rest.join("");
};

/**
 * Parse an emoji object into a string representation of the emoji
 * @param params - the emoji object
 * @param params.name - the name of the emoji
 * @param params.skin_tone - the skin tone of the emoji, if applicable
 * @param params.unicode - the Unicode code points of the emoji, if available
 * @returns the string representation of the emoji
 */
export function parseEmojis({ name, skin_tone, unicode }: Emoji): string {
  // if the unicode is available, use it to render the emoji directly
  if (unicode) {
    const emojiFromUnicode = convertUnicodeStrToEmoji(unicode);
    if (emojiFromUnicode) {
      return emojiFromUnicode;
    }
  }

  // the name can carry the tone itself, as mrkdwn and markdown text do (`wave::skin-tone-3`)
  const [, base_name = name, name_tone] = /^(.+?)::skin-tone-([2-6])(?:-[2-6])?$/.exec(name) ?? [];
  const emoji = findEmoji(base_name);
  // Slack shows an emoji it doesn't have as typed
  if (!emoji) return `:${name}:`;

  const tone = skin_tone ?? (name_tone && Number(name_tone));
  return tone && tone >= 2 && tone <= 6 ? addSkinTone(emoji, tone) : emoji;
}
