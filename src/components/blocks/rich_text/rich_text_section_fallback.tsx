import { RichTextSectionElementStyle } from "../../../types";
import { merge_classes } from "../../../utils";

/**
 * Any rich text section element this library has no renderer for, including types Slack adds
 * later. Typed loosely on purpose: the element may not be in our union at all.
 */
export type UnknownRichTextSectionElement = {
  type: string;
  text?: unknown;
  style?: RichTextSectionElementStyle;
  [key: string]: unknown;
};

const str = (value: unknown) =>
  typeof value === "string" && value.trim() !== "" ? value : undefined;

/**
 * The plain text to show for an element we can't render richly, so it doesn't vanish and leave
 * a gap in the sentence ("The signed contract is ."). Returns undefined when there is nothing
 * sensible to show.
 */
export const getRichTextSectionFallbackText = (
  element: UnknownRichTextSectionElement,
): string | undefined => {
  switch (element.type) {
    case "file":
      return str(element.text) ?? "File";
    case "list_record":
      return str(element.text) ?? "List item";
    case "salesforce_data_field":
      return (
        str(element.salesforce_field_label) ??
        str(element.salesforce_field_api_name) ??
        "Salesforce field"
      );
    default:
      return str(element.text);
  }
};

export const RichTextSectionFallback = (props: { element: UnknownRichTextSectionElement }) => {
  const { element } = props;
  const text = getRichTextSectionFallbackText(element);
  if (text === undefined) return null;

  const { style } = element;

  return (
    <span
      data-element-type={element.type}
      className={merge_classes([
        "slack_blocks_to_jsx__rich_text_section_element_fallback",
        style?.italic ? "italic" : "",
        style?.strike ? "line-through" : "",
        style?.underline ? "underline" : "",
        style?.bold ? "font-semibold" : "",
      ])}
    >
      {text}
    </span>
  );
};
