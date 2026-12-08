import type { OptionObject, TextObject } from "../types";

// Only a text object's declared fields: unknown extras in the block JSON never reach a payload.
export const knownText = ({ type, text, emoji, verbatim }: TextObject): TextObject =>
  ({
    type,
    text,
    ...(emoji === undefined ? {} : { emoji }),
    ...(verbatim === undefined ? {} : { verbatim }),
  }) as TextObject;

// What Slack sends back for a chosen select/radio/checkbox option. No `url` (only overflow options
// carry one, filtered there) and no unknown extras: block JSON is untrusted.
export const knownOption = (option: OptionObject): OptionObject => ({
  text: knownText(option.text),
  value: option.value,
  ...(option.description ? { description: knownText(option.description) } : {}),
});
