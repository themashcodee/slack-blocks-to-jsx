import { RichTextSectionElement as RichTextSectionElementType } from "../../../types";
import { merge_classes } from "../../../utils";
import { SlackDate } from "../../../utils/markdown_parser/sub_elements";
import { RichTextSectionBroadcast } from "./rich_text_section_broadcast";
import { RichTextSectionChannel } from "./rich_text_section_channel";
import { RichTextSectionColor } from "./rich_text_section_color";
import { RichTextSectionEmoji } from "./rich_text_section_emoji";
import {
  RichTextSectionFallback,
  UnknownRichTextSectionElement,
} from "./rich_text_section_fallback";
import { RichTextSectionLink } from "./rich_text_section_link";
import { RichTextSectionTag } from "./rich_text_section_tag";
import { RichTextSectionUser } from "./rich_text_section_user";
import { RichTextSectionUserGroup } from "./rich_text_section_user_group";

type RichTextSectionElementProps = {
  element: RichTextSectionElementType;
};

export const RichTextSectionElement = (props: RichTextSectionElementProps) => {
  const { element } = props;

  if (element.type === "user") return <RichTextSectionUser {...element} />;
  if (element.type === "channel") return <RichTextSectionChannel {...element} />;
  if (element.type === "broadcast") return <RichTextSectionBroadcast {...element} />;
  if (element.type === "color") return <RichTextSectionColor {...element} />;
  if (element.type === "emoji") return <RichTextSectionEmoji {...element} />;
  if (element.type === "usergroup") return <RichTextSectionUserGroup {...element} />;
  if (element.type === "link") return <RichTextSectionLink {...element} />;
  if (element.type === "tag") return <RichTextSectionTag {...element} />;
  // Rendered as a bare link to the permalink; Slack's "Private message" tag for viewers who
  // can't open the source needs access data this library doesn't have.
  if (element.type === "message_mention")
    return <RichTextSectionLink type="link" url={element.url} style={element.style} />;

  if (element.type === "text") {
    const { text, style } = element;

    return (
      <span
        className={merge_classes([
          "slack_blocks_to_jsx__rich_text_section_element_text",
          style?.italic ? "italic" : "",
          style?.strike ? "line-through" : "",
          style?.underline ? "underline" : "",
          style?.code ? "slack_inline_code" : "",
          style?.bold ? "font-semibold" : "",
        ])}
      >
        {text}
      </span>
    );
  }

  if (element.type === "date") {
    const { timestamp, format, url, fallback, style } = element;

    return (
      <span
        className={merge_classes([
          "slack_blocks_to_jsx__rich_text_section_element_date",
          style?.italic ? "italic" : "",
          style?.strike ? "line-through" : "",
          style?.underline ? "underline" : "",
          style?.code ? "slack_inline_code" : "",
          style?.bold ? "font-semibold" : "",
        ])}
      >
        <SlackDate
          element={{
            type: "slack_date",
            value: {
              fallbackText: fallback ?? "",
              optionalLink: url ?? "",
              timestamp: timestamp.toString(),
              tokenString: format,
            },
          }}
        />
      </span>
    );
  }

  // citation, file, list_record, salesforce_data_field, and any type Slack adds later: show
  // their text rather than dropping them.
  return <RichTextSectionFallback element={element as unknown as UnknownRichTextSectionElement} />;
};
