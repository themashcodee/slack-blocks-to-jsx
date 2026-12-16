import {
  RichTextSectionTag as RichTextSectionTagType,
  RichTextSectionTagColor,
} from "../../../types";
import { merge_classes } from "../../../utils";

type Props = RichTextSectionTagType;

// Approximations of Slack's tag colors, taken from its docs rather than measured in the client.
// Kept as literal class strings so Tailwind picks them up.
const COLOR_CLASSES: Record<RichTextSectionTagColor | "neutral", string> = {
  neutral: "bg-[#EBEBEB] text-[#454447] dark:bg-[#ABABAD]/20 dark:text-[#D1D2D3]",
  gray: "bg-[#EBEBEB] text-[#454447] dark:bg-[#ABABAD]/20 dark:text-[#D1D2D3]",
  brown: "bg-[#F3E8DE] text-[#7A4B26] dark:bg-[#A0714F]/25 dark:text-[#E3C2A5]",
  purple: "bg-[#F1E6F7] text-[#7A2E9C] dark:bg-[#9E4BC4]/25 dark:text-[#DDB3F0]",
  indigo: "bg-[#E8EAFB] text-[#3F46B8] dark:bg-[#5C63D6]/25 dark:text-[#B9BDF5]",
  blue: "bg-[#E1F0FB] text-[#1264A3] dark:bg-[#1D9BD1]/25 dark:text-[#8DCDF0]",
  green: "bg-[#E3F4EA] text-[#007A5A] dark:bg-[#2BAC76]/25 dark:text-[#8FDBB8]",
  yellow: "bg-[#FCF2D4] text-[#8A6100] dark:bg-[#ECB22E]/25 dark:text-[#F2D27F]",
  orange: "bg-[#FDEBDC] text-[#B35200] dark:bg-[#E8912D]/25 dark:text-[#F5BE85]",
  red: "bg-[#FBE5E6] text-[#C11B2B] dark:bg-[#E01E5A]/25 dark:text-[#F5A3B5]",
};

export const RichTextSectionTag = (props: Props) => {
  const { text, color, style } = props;
  const colorClasses = (color && COLOR_CLASSES[color]) || COLOR_CLASSES.neutral;

  return (
    <span
      data-tag-color={color || undefined}
      className={merge_classes([
        "slack_blocks_to_jsx__rich_text_section_element_tag",
        "inline-block rounded px-1.5 py-px mx-px text-[0.85em] leading-snug font-medium align-baseline whitespace-nowrap",
        colorClasses,
        style?.italic ? "italic" : "",
        style?.strike ? "line-through" : "",
        style?.underline ? "underline" : "",
        style?.bold ? "font-bold" : "",
      ])}
    >
      {text}
    </span>
  );
};
