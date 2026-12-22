import { TextObject, SlackFileObject, SlackIconObject } from "./objects";
import {
  ButtonElement,
  CheckboxesElement,
  DatePickerElement,
  Element,
  ImageElement,
  MultiStaticSelectElement,
  PlainTextInputElement,
  RadioButtonsElement,
  StaticSelectElement,
  UsersSelectElement,
  EmailInputElement,
  UrlTextInputElement,
  NumberInputElement,
  TimePickerElement,
  DateTimePickerElement,
  ExternalSelectElement,
  ConversationsSelectElement,
  ChannelsSelectElement,
  MultiExternalSelectElement,
  MultiUsersSelectElement,
  MultiConversationsSelectElement,
  MultiChannelsSelectElement,
  FileInputElement,
  RichTextInputElement,
  UrlSourceElement,
  OverflowMenuElement,
} from ".";
import { RichTextBlockElement } from "../types";
import { ComponentPropsWithoutRef } from "react";

export type Block =
  | ActionsBlock
  | AlertBlock
  | AuthProviderBlock
  | CardBlock
  | CarouselBlock
  | ContainerBlock
  | ContextBlock
  | ContextActionsBlock
  | DataTableBlock
  | DataVisualizationBlock
  | DividerBlock
  | FileBlock
  | HeaderBlock
  | ImageBlock
  | InputBlock
  | LayoutBlock
  | MarkdownBlock
  | PlanBlock
  | QuestionBlock
  | SectionBlock
  | TableBlock
  | TaskCardBlock
  | VideoBlock
  | RichTextBlock;

export type ActionsBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q?cdn_fallback=1&force_cold_boot=1#%7B%22blocks%22:%5B%7B%22type%22:%22actions%22,%22block_id%22:%22actions1%22,%22elements%22:%5B%7B%22type%22:%22static_select%22,%22placeholder%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Which%20witch%20is%20the%20witchiest%20witch?%22%7D,%22action_id%22:%22select_2%22,%22options%22:%5B%7B%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Matilda%22%7D,%22value%22:%22matilda%22%7D,%7B%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Glinda%22%7D,%22value%22:%22glinda%22%7D,%7B%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Granny%20Weatherwax%22%7D,%22value%22:%22grannyWeatherwax%22%7D,%7B%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Hermione%22%7D,%22value%22:%22hermione%22%7D%5D%7D,%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Cancel%22%7D,%22value%22:%22cancel%22,%22action_id%22:%22button_1%22%7D%5D%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#actions View here}
   *
   * A block that is used to hold multiple interactive {@link https://api.slack.com/reference/messaging/block-elements elements}.
   */
  type: "actions";
  /**
   * An array of interactive {@link https://api.slack.com/reference/messaging/block-elements elements objects} - {@link https://api.slack.com/reference/messaging/block-elements#button buttons}, {@link https://api.slack.com/reference/messaging/block-elements#select select menus}, {@link https://api.slack.com/reference/messaging/block-elements#overflow overflow menus}, or {@link https://api.slack.com/reference/messaging/block-elements#datepicker date pickers}. There is a maximum of 25 elements in each action block.
   */
  elements: Element[];
  /**
   * A string acting as a unique identifier for a block. If not specified, a ***block_id*** will be generated. You can use this ***block_id*** when you receive an interaction payload to {@link https://api.slack.com/interactivity/handling#payloads identify the source of the action}. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
};

export type ContextBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22blocks%22:%5B%7B%22type%22:%22context%22,%22elements%22:%5B%7B%22type%22:%22image%22,%22image_url%22:%22https://image.freepik.com/free-photo/red-drawing-pin_1156-445.jpg%22,%22alt_text%22:%22images%22%7D,%7B%22type%22:%22mrkdwn%22,%22text%22:%22Location:%20*Dogpatch*%22%7D%5D%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#context View here}
   *
   * Displays message context, which can include both images and text.
   */
  type: "context";
  /**
   * An array of {@link https://api.slack.com/reference/messaging/block-elements#image image elements} and {@link https://api.slack.com/reference/messaging/composition-objects#text text objects}. Maximum number of items is 10.
   */
  elements: (ImageElement | TextObject)[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
};

export type DividerBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22blocks%22:%5B%7B%22type%22:%22divider%22,%22block_id%22:%22divider1%22%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#divider View here}
   *
   * A content divider, like an ***<hr>***, to split up different blocks inside of a message. The divider block is nice and neat, requiring only a ***type***.
   */
  type: "divider";
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
};

export type FileBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Example: {@link https://api.slack.com/reference/block-kit/blocks#file_examples View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#file View here}
   *
   * Displays a {@link https://api.slack.com/messaging/files/remote remote file}. You can't add this block to app surfaces directly, but it will show up when {@link https://api.slack.com/messaging/retrieving retrieving messages} that contain remote files.
   *
   * If you want to add remote files to messages, {@link https://api.slack.com/messaging/files/remote follow our guide}.
   */
  type: "file";
  /**
   * The external unique ID for this file.
   */
  external_id: string;
  /**
   * At the moment, **source*** will always be remote for a ***remote*** file.
   */
  source: "remote";
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
};

export type HeaderBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22type%22:%22home%22,%22blocks%22:%5B%7B%22type%22:%22header%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Budget%20Performance%22%7D%7D,%7B%22type%22:%22divider%22%7D,%7B%22type%22:%22section%22,%22fields%22:%5B%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Current%20Quarter*%5CnBudget:%20$18,000%20(ends%20in%2053%20days)%5CnSpend:%20$4,289.70%5CnRemain:%20$13,710.30%22%7D,%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Top%20Expense%20Categories*%5Cn:airplane:%20Flights%20%C2%B7%2030%25%5Cn:taxi:%20Taxi%20/%20Uber%20/%20Lyft%20%C2%B7%2024%25%20%5Cn:knife_fork_plate:%20Client%20lunch%20/%20meetings%20%C2%B7%2018%25%22%7D%5D%7D,%7B%22type%22:%22context%22,%22elements%22:%5B%7B%22type%22:%22image%22,%22image_url%22:%22https://api.slack.com/img/blocks/bkb_template_images/placeholder.png%22,%22alt_text%22:%22placeholder%22%7D%5D%7D,%7B%22type%22:%22header%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Expenses%20Awaiting%20Your%20Approval%22%7D%7D,%7B%22type%22:%22divider%22%7D,%7B%22type%22:%22context%22,%22elements%22:%5B%7B%22type%22:%22mrkdwn%22,%22text%22:%22Submitted%20by%22%7D,%7B%22type%22:%22image%22,%22image_url%22:%22https://api.slack.com/img/blocks/bkb_template_images/profile_3.png%22,%22alt_text%22:%22Dwight%20Schrute%22%7D,%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Dwight%20Schrute*%22%7D%5D%7D,%7B%22type%22:%22section%22,%22text%22:%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Team%20Lunch%20(Internal)*%5CnCost:%20*$85.50USD*%5CnDate:%20*10/16/2019*%5CnService%20Provider:%20*Honest%20Sandwiches*%20%20%5CnExpense%20no.%20*%3Cfakelink.toUrl.com%7C#1797PD%3E*%22%7D,%22accessory%22:%7B%22type%22:%22image%22,%22image_url%22:%22https://api.slack.com/img/blocks/bkb_template_images/creditcard.png%22,%22alt_text%22:%22credit%20card%22%7D%7D,%7B%22type%22:%22actions%22,%22elements%22:%5B%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Approve%22,%22emoji%22:true%7D,%22style%22:%22primary%22,%22value%22:%22approve%22%7D,%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Decline%22,%22emoji%22:true%7D,%22style%22:%22danger%22,%22value%22:%22decline%22%7D,%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22View%20Details%22,%22emoji%22:true%7D,%22value%22:%22details%22%7D%5D%7D,%7B%22type%22:%22divider%22%7D,%7B%22type%22:%22context%22,%22elements%22:%5B%7B%22type%22:%22mrkdwn%22,%22text%22:%22Submitted%20by%22%7D,%7B%22type%22:%22image%22,%22image_url%22:%22https://api.slack.com/img/blocks/bkb_template_images/profile_2.png%22,%22alt_text%22:%22Pam%20Beasely%22%7D,%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Pam%20Beasely*%22%7D%5D%7D,%7B%22type%22:%22section%22,%22text%22:%7B%22type%22:%22mrkdwn%22,%22text%22:%22*Flights%20to%20New%20York*%5CnCost:%20*$520.78USD*%5CnDate:%20*10/18/2019*%5CnService%20Provider:%20*Delta%20Airways*%5CnExpense%20no.%20*%3Cfakelink.toUrl.com%7C#1803PD%3E*%22%7D,%22accessory%22:%7B%22type%22:%22image%22,%22image_url%22:%22https://api.slack.com/img/blocks/bkb_template_images/plane.png%22,%22alt_text%22:%22plane%22%7D%7D,%7B%22type%22:%22actions%22,%22elements%22:%5B%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Approve%22,%22emoji%22:true%7D,%22style%22:%22primary%22,%22value%22:%22approve%22%7D,%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Decline%22,%22emoji%22:true%7D,%22style%22:%22danger%22,%22value%22:%22decline%22%7D,%7B%22type%22:%22button%22,%22text%22:%7B%22type%22:%22plain_text%22,%22text%22:%22View%20Details%22,%22emoji%22:true%7D,%22value%22:%22details%22%7D%5D%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#header View here}
   *
   * A ***header*** is a plain-text block that displays in a larger, bold font. Use it to delineate between different groups of content in your app's surfaces.
   */
  type: "header";
  /**
   * The text for the block, in the form of a {@link https://api.slack.com/reference/messaging/composition-objects#text **plain_text** text object}. Maximum length for the ***text*** in this field is 150 characters.
   */
  text: TextObject<"plain_text">;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * Heading level. Values ***1*** through ***4*** correspond to ***H1***-***H4*** heading levels respectively and control the rendered size of the header.
   *
   * Added to Slack's `header` block schema in the 2026-03-06 Block Kit refresh ({@link https://docs.slack.dev/changelog/2026/03/06/block-kit-rich-text/ changelog}). When omitted, Slack and this renderer fall back to the pre-rollout single-size header rendering (equivalent to ***H3***).
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/header-block View here}
   */
  level?: 1 | 2 | 3 | 4;
};

export type ImageBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22blocks%22:%5B%7B%22type%22:%22image%22,%22title%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Please%20enjoy%20this%20photo%20of%20a%20kitten%22%7D,%22block_id%22:%22image4%22,%22image_url%22:%22http://placekitten.com/500/500%22,%22alt_text%22:%22An%20incredibly%20cute%20kitten.%22%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#image View here}
   *
   * A simple image block, designed to make those cat photos really pop.
   */
  type: "image";
  /**
   * The URL of the image to be displayed. Maximum length for this field is 3000 characters.
   */
  image_url?: string;
  /**
   * A Slack image file object. Either image_url or slack_file must be provided.
   */
  slack_file?: SlackFileObject;
  /** Width of image in pixels (NOT PRESENT IN THE SLACK API BUT THEY ADD IT DYNAMICALLY) */
  image_width?: number;
  /** Height of image in pixels (NOT PRESENT IN THE SLACK API BUT THEY ADD IT DYNAMICALLY) */
  image_height?: number;
  /**  Size of image in bytes (NOT PRESENT IN THE SLACK API BUT THEY ADD IT DYNAMICALLY) */
  image_bytes?: number;
  /** An optional flag indicating that this image is a piece of a larger image. (NOT PRESENT IN THE SLACK API BUT THEY ADD IT DYNAMICALLY) */
  is_animated?: boolean;
  /** Fallback configuration for this image. (NOT PRESENT IN THE SLACK API BUT THEY ADD IT DYNAMICALLY) */
  fallback?: `${number}x${number}px image`;
  /**
   * A plain-text summary of the image. This should not contain any markup. Maximum length for this field is 2000 characters.
   */
  alt_text: string;
  /**
   * An optional title for the image in the form of a {@link https://api.slack.com/reference/messaging/composition-objects#text text object} that can only be of ***type: plain_text***. Maximum length for the ***text*** in this field is 2000 characters.
   */
  title?: TextObject<"plain_text">;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
};

export type InputBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22title%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Add%20info%20to%20feedback%22,%22emoji%22:true%7D,%22submit%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Save%22,%22emoji%22:true%7D,%22type%22:%22modal%22,%22blocks%22:%5B%7B%22type%22:%22input%22,%22element%22:%7B%22type%22:%22plain_text_input%22%7D,%22label%22:%7B%22type%22:%22plain_text%22,%22text%22:%22Label%22,%22emoji%22:true%7D%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#input View here}
   *
   * A block that collects information from users - it can hold a {@link https://api.slack.com/reference/block-kit/block-elements#input plain-text input element}, a {@link https://api.slack.com/reference/block-kit/block-elements#checkboxes checkbox element}, a {@link radio button element}, a {@link https://api.slack.com/reference/block-kit/block-elements#select select menu element}, a {@link https://api.slack.com/reference/block-kit/block-elements#multi_select multi-select menu element}, or a {@link https://api.slack.com/reference/block-kit/block-elements#datepicker datepicker}.
   *
   * Read our guides to collecting input {@link https://api.slack.com/surfaces/modals#gathering_input in modals} or {@link https://api.slack.com/surfaces/tabs/using#gathering_input in Home tabs} to learn how input blocks pass information to your app.
   */
  type: "input";
  /**
   * A label that appears above an input element in the form of a text object that must have ***type*** of ***plain_text***. Maximum length for the ***text*** in this field is 2000 characters.
   */
  label: TextObject<"plain_text">;
  /**
   * A plain-text input element, a checkbox element, a radio button element, a select menu element, a multi-select menu element, or a datepicker.
   */
  element:
    | PlainTextInputElement
    | CheckboxesElement
    | RadioButtonsElement
    | StaticSelectElement
    | MultiStaticSelectElement
    | MultiExternalSelectElement
    | MultiUsersSelectElement
    | MultiConversationsSelectElement
    | MultiChannelsSelectElement
    | DatePickerElement
    | DateTimePickerElement
    | TimePickerElement
    | UsersSelectElement
    | ExternalSelectElement
    | ConversationsSelectElement
    | ChannelsSelectElement
    | EmailInputElement
    | UrlTextInputElement
    | NumberInputElement
    | FileInputElement
    | RichTextInputElement;
  /**
   * A boolean that indicates whether or not the use of elements in this block should dispatch a {@link https://api.slack.com/reference/interaction-payloads/block-actions ***block_actions*** payload}. Defaults to false.
   */
  dispatch_action?: boolean;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message or view and each iteration of a message or view. If a message or view is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * An optional hint that appears below an input element in a lighter grey. It must be a {@link https://api.slack.com/reference/messaging/composition-objects#text text object} with a ***type*** of ***plain_text***. Maximum length for the ***text*** in this field is 2000 characters.
   */
  hint?: TextObject<"plain_text">;
  /**
   * A boolean that indicates whether the input element may be empty when a user submits the modal. Defaults to ***false***.
   */
  optional?: boolean;
};

export type SectionBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://app.slack.com/block-kit-builder/T0385D58J4Q#%7B%22blocks%22:%5B%7B%22type%22:%22section%22,%22text%22:%7B%22text%22:%22*Sally*%20has%20requested%20you%20set%20the%20deadline%20for%20the%20Nano%20launch%20project%22,%22type%22:%22mrkdwn%22%7D,%22accessory%22:%7B%22type%22:%22datepicker%22%7D%7D%5D%7D View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#section View here}
   *
   * A ***section*** is one of the most flexible blocks available - it can be used as a simple text block, in combination with text fields, or side-by-side with any of the available {@link https://api.slack.com/reference/messaging/block-elements block elements}.
   */
  type: "section";
  /**
   * The text for the block, in the form of a {@link https://api.slack.com/reference/messaging/composition-objects#text text object}. Maximum length for the text in this field is 3000 characters. This field is not required if a valid array of fields objects is provided instead.
   */
  text?: TextObject;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. You can use this ***block_id*** when you receive an interaction payload to {@link https://api.slack.com/interactivity/handling#payloads identify the source of the action}. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * Required if no ***text*** is provided. An array of {@link https://api.slack.com/reference/messaging/composition-objects#text text objects}. Any text objects included with ***fields*** will be rendered in a compact format that allows for 2 columns of side-by-side text. Maximum number of items is 10. Maximum length for the ***text*** in each item is 2000 characters. {@link https://api.slack.com/tools/block-kit-builder?blocks=%5B%0A%09%7B%0A%09%09%22type%22%3A%20%22section%22%2C%0A%09%09%22text%22%3A%20%7B%0A%09%09%09%22text%22%3A%20%22A%20message%20*with%20some%20bold%20text*%20and%20_some%20italicized%20text_.%22%2C%0A%09%09%09%22type%22%3A%20%22mrkdwn%22%0A%09%09%7D%2C%0A%09%09%22fields%22%3A%20%5B%0A%09%09%09%7B%0A%09%09%09%09%22type%22%3A%20%22mrkdwn%22%2C%0A%09%09%09%09%22text%22%3A%20%22*Priority*%22%0A%09%09%09%7D%2C%0A%09%09%09%7B%0A%09%09%09%09%22type%22%3A%20%22mrkdwn%22%2C%0A%09%09%09%09%22text%22%3A%20%22*Type*%22%0A%09%09%09%7D%2C%0A%09%09%09%7B%0A%09%09%09%09%22type%22%3A%20%22plain_text%22%2C%0A%09%09%09%09%22text%22%3A%20%22High%22%0A%09%09%09%7D%2C%0A%09%09%09%7B%0A%09%09%09%09%22type%22%3A%20%22plain_text%22%2C%0A%09%09%09%09%22text%22%3A%20%22String%22%0A%09%09%09%7D%0A%09%09%5D%0A%09%7D%0A%5D Click here for an example}.
   */
  fields?: TextObject[];
  /**
   * One of the available {@link https://api.slack.com/reference/messaging/block-elements element objects}.
   */
  accessory?: Element;
  /**
   * When set to true, the full text is always displayed. When false or omitted, long text may be truncated with a "see more" option.
   */
  expand?: boolean;
};

export type VideoBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Example: {@link https://api.slack.com/reference/block-kit/blocks#video_examples View here}
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#video View here}
   *
   * A ***video*** block is designed to embed videos in all app surfaces (e.g. link unfurls, messages, modals, App Home) — anywhere you can put blocks! To use the video block within your app, you must have the ***links.embed:write*** scope.
   *
   * Requirements
   * - Video blocks can only be posted by apps; users are not allowed to post embedded videos directly from Block Kit Builder.
   * - Your app must have the the ***links.embed:write*** scope for both user and bot tokens.
   * - ***video_url*** has to be included in the {@link https://api.slack.com/reference/messaging/link-unfurling#configuring_domains unfurl domains} specified in your app.
   * - ***video_url*** should be publicly accessible, unless the app relies on information received from the {@link https://api.slack.com/apis/connections/events-api Events API} payloads to make a decision on whether the viewer(s) of the content should have access. If so, the service could create a unique URL accessible only via Slack.
   * - ***video_url*** must be compatible with an embeddable iFrame.
   * - ***video_url*** must return a 2xx code OR 3xx with less than 5 redirects and an eventual 2xx.
   * - ***video_url*** must not point to any Slack-related domain.
   *
   * Constraints
   * - Embeddable video players only (audio-only permitted)
   * - Navigation, scrolling and overlays are not allowed within the iFrame.
   * - Interactivity (e.g. likes, comments, and reactions) are allowed within your player but shouldn't completely overlay or navigate away from the content being embedded. These interactions will be anonymous since no user data is transferred to the embedded view.
   *
   * The metadata received in the Block payload will be used to construct the description, provider, and title of the video in all clients. Developers have the flexibility to leave non-mandatory fields null and use other blocks to format this content.
   */
  type: "video";
  /**
   * A tooltip for the video. Required for accessibility
   */
  alt_text: string;
  /**
   * Author name to be displayed. Must be less than 50 characters.
   */
  author_name?: string;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * Description for video in plain text format.
   */
  description?: TextObject<"plain_text">;
  /**
   * Icon for the video provider - ex. Youtube icon
   */
  provider_icon_url?: string;
  /**
   * The originating application or domain of the video ex. Youtube
   */
  provider_name?: string;
  /**
   * Video title in plain text format. Must be less than 200 characters.
   */
  title: TextObject<"plain_text">;
  /**
   * Hyperlink for the title text. Must correspond to the non-embeddable URL for the video. Must go to an HTTPS URL.
   */
  title_url?: string;
  /**
   * The thumbnail image URL
   */
  thumbnail_url: string;
  /**
   * The URL to be embedded. Must match any existing {@link https://api.slack.com/reference/messaging/link-unfurling#configuring_domains unfurl domains} within the app and point to a HTTPS URL.
   */
  video_url: string;
  /**
   * This is a custom property added by slack-block-to-jsx library to more control over iframe
   */
  iframeProps?: ComponentPropsWithoutRef<"iframe">;
};

export type TableBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * Note: Slack's blocks.json lists Home tabs too, but our testing shows the table block only
   * renders in Messages — Modals and Home tabs don't support it.
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/table-block/ View here}
   *
   * A ***table*** block displays data in a structured table format. It supports up to 100 rows with 20 cells each. Only one table is allowed per message.
   */
  type: "table";
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * An array of table rows. Maximum 100 rows, each row can have up to 20 cells.
   */
  rows: TableCell[][];
  /**
   * Optional array to configure column behavior. Can specify alignment and text wrapping. Maximum 20 configuration items.
   */
  column_settings?: TableColumnSetting[];
};

export type TableCell =
  | {
      /**
       * The type of cell content
       */
      type: "raw_text";
      /**
       * The text content of the cell
       */
      text: string;
    }
  | DataTableRawNumberCell
  | RichTextBlock;

export type TableColumnSetting = {
  /**
   * Text alignment for the column. Defaults to left.
   */
  align?: "left" | "center" | "right";
  /**
   * Whether text should wrap in the column. Defaults to false.
   */
  is_wrapped?: boolean;
};

export type DataTableBlock = {
  /**
   * Available in surfaces: **Messages**, **Home tabs**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/data-table-block View here}
   *
   * A ***data_table*** block is a rich table that supports pagination, sorting, and interactive
   * {@link DataTableActionCell action cells}. The first row is the header (it cannot contain
   * ***rich_text*** cells). A table has 2 to 201 rows (1 header plus up to 200 rows) and 1 to 20
   * columns, and every row must have the same number of cells.
   *
   * Sorting is alphabetical by default, and numeric when every cell in the column is
   * ***raw_number***.
   */
  type: "data_table";
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
  /**
   * An array of table rows, each an array of cells. The first row is the header.
   */
  rows: DataTableCell[][];
  /**
   * A caption for the table, used as the value of the HTML ***caption*** element.
   */
  caption: string;
  /**
   * Number of rows per page. Minimum 1, maximum 100. Defaults to 5.
   */
  page_size?: number;
  /**
   * The 0-based index of the column that uniquely identifies each row (the row header), which
   * screen readers treat as the row's primary identifier. Defaults to 0.
   */
  row_header_column_index?: number;
};

export type DataTableRawTextCell = {
  type: "raw_text";
  /**
   * The text content of the cell. Minimum length 1.
   */
  text: string;
};

export type DataTableRawNumberCell = {
  type: "raw_number";
  /**
   * The numeric value of the cell, used for numeric sorting.
   */
  value: number;
  /**
   * Optional display text shown instead of ***value***. Minimum length 1.
   */
  text?: string;
};

export type DataTableActionCell = {
  type: "action_cell";
  /**
   * The {@link ButtonElement button} rendered in the cell. Set its ***value*** to identify the row
   * so your app can tell which row was clicked.
   */
  element: ButtonElement;
  /**
   * A cell displayed in place of the button on clients that don't support action cells.
   */
  fallback?: DataTableRawTextCell | DataTableRawNumberCell;
};

export type DataTableCell =
  | DataTableRawTextCell
  | DataTableRawNumberCell
  | DataTableActionCell
  | RichTextBlock;

export type RichTextBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   *  * Example: {@link https://app.slack.com/block-kit-builder/T01HP7H5HME#%7B%22blocks%22:%5B%7B%22type%22:%22rich_text%22,%22elements%22:%5B%7B%22type%22:%22rich_text_section%22,%22elements%22:%5B%7B%22type%22:%22text%22,%22text%22:%22Hello%20there,%20I%20am%20a%20basic%20rich%20text%20block!%22%7D%5D%7D%5D%7D%5D%7D View here}
   *
   * * Docs: {@link https://api.slack.com/reference/block-kit/blocks#rich_text View here}
   *
   * A ***rich_text*** block is a formatted, structured representation of text. It is the output of the Slack client's WYSIWYG composer, so all messages sent by end-users will have this format. You can use this block to create your own formatted text in Block Kit Builder or include user-defined formatted text in your Block Kit payload. You might encounter ***rich_text*** blocks in message payloads coming from our APIs, as a built-in type in the next-generation Slack platform, or as output of the ***rich_text_input*** block.
   */
  type: "rich_text";
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated. Maximum length for this field is 255 characters. ***block_id*** should be unique for each message and each iteration of a message. If a message is updated, use a new ***block_id***.
   */
  block_id?: string;
  /**
   * An array of rich text objects - rich_text_section, rich_text_list, rich_text_preformatted, and rich_text_quote. See your specific desired element below for more details.
   */
  elements: RichTextBlockElement[];
};

export type ContextActionsBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/context-actions-block/ View here}
   *
   * Displays actions as contextual info, which can include both feedback buttons and icon buttons.
   */
  type: "context_actions";
  elements: Element[];
  block_id?: string;
};

export type MarkdownBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/markdown-block/ View here}
   *
   * Displays formatted markdown text.
   */
  type: "markdown";
  text: string;
  block_id?: string;
};

export type PlanBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/plan-block/ View here}
   *
   * Displays a plan made up of one or more {@link TaskCardBlock task cards}.
   */
  type: "plan";
  title: string;
  tasks?: TaskCardBlock[];
  block_id?: string;
};

export type TaskCardBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/task-card-block/ View here}
   *
   * Displays a single task with a status, optional details, output, and sources. Task cards can
   * stand alone or be nested inside a {@link PlanBlock}.
   */
  type: "task_card";
  task_id: string;
  title: string;
  details?: RichTextBlock;
  output?: RichTextBlock;
  sources?: UrlSourceElement[];
  status?: "pending" | "in_progress" | "complete" | "error";
  block_id?: string;
};

/**
 * One choice in a {@link Question}.
 */
export type QuestionOption = {
  /**
   * The text of the option. Maximum length is 75 characters. Unique within the question.
   */
  label: string;
  /**
   * A second line under the label that explains the option. Maximum length is 200 characters.
   */
  description?: string;
  /**
   * Text shown in a code-style panel while the option is selected. Maximum length is 2000
   * characters.
   */
  preview?: string;
};

/**
 * One question in a {@link QuestionBlock}. An ***Other*** option is added to every question.
 */
export type Question = {
  /**
   * The question to ask. Maximum length is 500 characters. Unique within the block.
   */
  question: string;
  /**
   * A short label shown above the question. Maximum length is 30 characters. Unique within the
   * block.
   */
  header: string;
  /**
   * 2 to 10 options.
   */
  options: QuestionOption[];
  /**
   * Whether the user can choose more than one option. Defaults to ***false***.
   */
  multi_select?: boolean;
};

/**
 * Slack's record of the answer to one {@link Question}.
 */
export type QuestionAnswer = {
  question: string;
  /**
   * The chosen label, several labels joined with ***", "***, ***"Other: "*** followed by the typed
   * text, or an empty string for a skipped question.
   */
  answer: string;
  header?: string;
  selected_options?: string[];
  other_text?: string;
};

export type QuestionBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/question-block View here}
   *
   * A ***question*** block asks the user one or more multiple-choice questions and submits every
   * answer at once.
   */
  type: "question";
  /**
   * 1 to 10 questions.
   */
  questions: Question[];
  /**
   * Set by Slack once a user submits. The block then renders as a read-only summary.
   */
  submitted?: boolean;
  /**
   * Set by Slack once a user submits: one entry per question.
   */
  answers?: QuestionAnswer[];
  /**
   * Set by Slack: the ID of the user who submitted.
   */
  answered_by?: string;
  /**
   * Set by Slack for clients that can't render the block. Not rendered by this library.
   */
  fallback?: Block[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

/**
 * Severity level for an {@link AlertBlock}. Controls the icon and color accent.
 */
export type AlertLevel = "default" | "info" | "warning" | "error" | "success";

export type AlertBlock = {
  /**
   * Available in surfaces: **Modals**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/alert-block/ View here}
   *
   * An ***alert*** block displays a single-line status notification with an optional severity
   * level (***default***, ***info***, ***warning***, ***error***, or ***success***). Useful for
   * build failures, monitoring notifications, and quick status updates.
   */
  type: "alert";
  /**
   * A text object containing the alert's message. Maximum length for the ***text*** is 3000
   * characters. Supports mrkdwn formatting.
   */
  text: TextObject;
  /**
   * Severity level for the alert. Defaults to ***default*** when omitted. Slack renders a
   * matching icon and color accent for each level.
   */
  level?: AlertLevel;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

/**
 * An image used inside a {@link CardBlock} (for the hero image or the icon slot).
 */
export type CardImage = {
  /**
   * The URL of the image to be displayed.
   */
  image_url?: string;
  /**
   * A Slack image file object. Either ***image_url*** or ***slack_file*** must be provided.
   */
  slack_file?: SlackFileObject;
  /**
   * A plain-text summary of the image. Required for accessibility.
   */
  alt_text: string;
};

export type CardBlock = {
  /**
   * Available in surfaces: **Modals**, **Messages**, **Home tabs**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/card-block/ View here}
   *
   * A ***card*** block is a rich container with a title, optional subtitle and body text,
   * optional hero image and icon, and up to three action buttons. Cards can stand alone or be
   * nested inside a {@link CarouselBlock}.
   */
  type: "card";
  /**
   * A plain-text title for the card. Maximum length is 150 characters.
   */
  title?: TextObject<"plain_text">;
  /**
   * A plain-text subtitle. Rendered below the title in a smaller, muted style.
   * Maximum length is 150 characters.
   */
  subtitle?: TextObject<"plain_text">;
  /**
   * The card's main text. Supports mrkdwn when a {@link TextObject} of type ***mrkdwn*** is
   * passed. Maximum length is 200 characters (Slack truncates beyond that).
   */
  body?: TextObject;
  /**
   * Text shown below the body in a smaller, muted style. Maximum length is 200 characters.
   */
  subtext?: TextObject;
  /**
   * Large header image rendered above the title. Matches the {@link ImageBlock} element shape.
   */
  hero_image?: CardImage;
  /**
   * Small icon rendered next to the title (e.g. an app logo). Use either ***icon*** or
   * ***slack_icon***, not both.
   */
  icon?: CardImage;
  /**
   * One of Slack's built-in icons, rendered in the same place as ***icon***.
   */
  slack_icon?: SlackIconObject;
  /**
   * An array of up to 3 button elements. Rendered as a right-aligned row below the card body, with
   * a ***primary*** button last. With 3 buttons, a ***danger*** button moves to the far left.
   */
  actions?: ButtonElement[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

export type CarouselBlock = {
  /**
   * Available in surfaces: **Messages**, **Home tabs**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/carousel-block/ View here}
   *
   * A ***carousel*** block displays a horizontally-scrollable gallery of 1–10 cards.
   * Ideal for product listings, search results, and "pick one of these" selection flows.
   */
  type: "carousel";
  /**
   * An array of {@link CardBlock} entries. Minimum 1, maximum 10.
   */
  elements: CardBlock[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

export type ContainerBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/container-block View here}
   * * Changelog: {@link https://docs.slack.dev/changelog/2026/06/29/block-kit-container-block View here}
   *
   * A ***container*** block is a general-purpose wrapper that groups child blocks together
   * with an optional title, subtitle and icon, a configurable ***width***, and optional
   * collapse/expand behavior.
   */
  type: "container";
  /**
   * A plain-text title for the container, in the form of a {@link TextObject} of type
   * ***plain_text***. Maximum length is 150 characters.
   *
   * Note: Slack's reference docs type this (and ***subtitle***) as a string, but the API
   * actually expects a ***plain_text*** text object. Slack shows it as typed, so `:emoji:`
   * codes stay text. Optional when ***rich_text_title*** is set.
   */
  title?: TextObject<"plain_text">;
  /**
   * A title in the form of a {@link RichTextBlock}, for formatting, emoji, mentions and
   * links. Slack shows it in place of ***title*** when both are set.
   */
  rich_text_title?: RichTextBlock;
  /**
   * An optional subtitle rendered below the title in a smaller, muted style. A
   * {@link TextObject} of type ***plain_text*** or ***mrkdwn***. Maximum length is 150 characters.
   */
  subtitle?: TextObject;
  /**
   * An optional icon ({@link ImageElement}) rendered next to the title.
   */
  icon?: ImageElement;
  /**
   * The child blocks rendered inside the container. Maximum of 10 blocks.
   */
  child_blocks: Block[];
  /**
   * Controls the rendered width of the container. Defaults to ***standard***.
   */
  width?: "narrow" | "standard" | "wide" | "full";
  /**
   * When true, the container renders a clickable header that collapses and expands its
   * content. Defaults to ***false***.
   */
  is_collapsible?: boolean;
  /**
   * When ***is_collapsible*** is true, controls whether the container starts collapsed.
   * Defaults to ***false***.
   */
  default_collapsed?: boolean;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

export type LayoutBlock = {
  /**
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/layout-block View here}
   * * Changelog: {@link https://docs.slack.dev/changelog/2026/10/29/block-kit-layout-block View here}
   *
   * A ***layout*** block arranges other blocks into a grid of rows, each holding up to three
   * side-by-side {@link LayoutItem items}. It is purely visual: it adds no grid, table or group
   * semantics, and reading order follows source order.
   */
  type: "layout";
  /**
   * Describes the layout block. Shown above the grid as bold text only when
   * ***is_label_visible*** is true. Maximum length is 150 characters.
   */
  label: string;
  /**
   * The rows of the grid. Minimum 1, maximum 5.
   */
  rows: LayoutRow[];
  /**
   * When true, renders the ***label*** as bold text above the grid. Defaults to ***false***.
   */
  is_label_visible?: boolean;
  /**
   * Borders drawn around and between rows. ***none*** (default) draws nothing, ***rows*** draws an
   * outer border plus a horizontal divider between rows, and ***outer*** draws the outer border
   * only. There are never vertical dividers between items.
   */
  grid_lines?: "none" | "rows" | "outer";
  /**
   * Stable top-level blocks rendered by clients that don't support layout blocks. Not rendered by
   * this library, which supports layout blocks.
   */
  fallback?: Block[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

export type LayoutRow = {
  /**
   * The items rendered side by side in this row, in order. Minimum 1, maximum 3.
   */
  items: LayoutItem[];
};

export type LayoutItem = {
  /**
   * The child block rendered in this item. Allowed types are ***actions***, ***alert***,
   * ***card***, ***carousel***, ***container***, ***context***, ***data_table***,
   * ***data_visualization***, ***divider***, ***file***, ***header***, ***image***, ***input***,
   * ***rich_text***, ***section***, ***table*** and ***video***.
   */
  block: Block;
  /**
   * The item's proportional share of the row: ***narrow*** (weight 1), ***standard*** (weight 2,
   * the default) or ***wide*** (weight 3). A narrow item next to a wide item splits the row 1:3.
   */
  width?: "narrow" | "standard" | "wide";
  /**
   * Positions the item's content within its cell, following the text direction. Omit it to let
   * the content fill the cell.
   */
  horizontal_alignment?: "start" | "center" | "end";
};

export type AuthProviderBlock = {
  /**
   * Not yet in Slack's reference docs. Fields follow the Java Slack SDK's
   * {@link https://github.com/slackapi/java-slack-sdk/blob/v1.53.0/slack-api-model/src/main/java/com/slack/api/model/block/AuthProviderBlock.java AuthProviderBlock}.
   *
   * An ***auth_provider*** block displays an authentication provider: its icon, name and
   * connection state, with a Connect button when the user isn't connected.
   */
  type: "auth_provider";
  /**
   * Unique identifier for this provider within the app. Included in interaction payloads and used
   * to derive the connect button's ***action_id*** (***auth_provider_connect_<value>***). Maximum
   * length is 150 characters.
   */
  value: string;
  /**
   * Human-readable name of the provider. Maximum length is 75 characters.
   */
  name: TextObject<"plain_text">;
  /**
   * Whether this provider is currently connected for the user.
   */
  is_connected: boolean;
  /**
   * Brief description of what this connection enables. Maximum length is 150 characters.
   */
  description?: TextObject<"plain_text">;
  /**
   * HTTPS URL of the provider icon. Falls back to the app's avatar when absent.
   */
  icon_url?: string;
  /**
   * OAuth URL opened when the user clicks Connect.
   */
  auth_url?: string;
  /**
   * URL opened when the user clicks Disconnect.
   */
  disconnect_url?: string;
  /**
   * Display name of the connected account, shown when ***is_connected*** is true. Maximum length
   * is 75 characters.
   */
  connected_identity?: TextObject<"plain_text">;
  /**
   * Additional context about the connection, such as an org or workspace name. Maximum length is
   * 75 characters.
   */
  connected_context?: TextObject<"plain_text">;
  /**
   * Overflow menu shown when connected (for example Disconnect or Re-authenticate).
   */
  accessory?: OverflowMenuElement;
  /**
   * Stable blocks rendered by clients that don't recognize ***auth_provider***. Not rendered by
   * this library.
   */
  fallback?: Block[];
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};

/**
 * A single ⟨label, value⟩ pair plotted on a cartesian chart (line, bar, or area).
 */
export type DataVizDataPoint = {
  /**
   * The category this point belongs to. Matches an entry in
   * {@link DataVizAxisConfig.categories}.
   */
  label: string;
  /**
   * The numeric value for this point. May be negative.
   */
  value: number;
};

/**
 * A named collection of {@link DataVizDataPoint data points} rendered as one line,
 * one set of bars, or one filled area. The ***name*** is shown in the chart legend.
 */
export type DataVizSeries = {
  /**
   * The series name, shown in the chart legend.
   */
  name: string;
  /**
   * The data points for this series — typically one per category.
   */
  data: DataVizDataPoint[];
};

/**
 * Axis configuration for cartesian charts (***line***, ***bar***, ***area***). Pie charts
 * do not use this object.
 */
export type DataVizAxisConfig = {
  /**
   * The ordered category labels rendered along the X axis.
   */
  categories?: string[];
  /**
   * A label for the X axis.
   */
  x_label?: string;
  /**
   * A label for the Y axis.
   */
  y_label?: string;
};

/**
 * A single slice of a pie chart.
 */
export type DataVizSegment = {
  /**
   * The segment name, shown in the legend and used to compute its percentage.
   */
  label: string;
  /**
   * The segment value. Percentages are computed from the sum of all segment values.
   */
  value: number;
};

/**
 * A ***line***, ***bar***, or ***area*** chart. These plot one or more {@link DataVizSeries series}
 * against a shared set of categories described by {@link DataVizAxisConfig axis_config}.
 */
export type DataVizCartesianChart = {
  type: "line" | "bar" | "area";
  /**
   * The series to plot. Each series is drawn in the next color from the palette and listed
   * in the legend.
   */
  series: DataVizSeries[];
  /**
   * Axis configuration — categories and X / Y axis labels.
   */
  axis_config?: DataVizAxisConfig;
};

/**
 * A ***pie*** chart. Pie charts render a set of {@link DataVizSegment segments} and do not use
 * ***series*** or ***axis_config***.
 */
export type DataVizPieChart = {
  type: "pie";
  /**
   * The pie segments. Each segment's percentage is computed from the sum of all values.
   */
  segments: DataVizSegment[];
};

/**
 * The chart definition for a {@link DataVisualizationBlock}. The shape depends on the chart
 * ***type***: ***line*** / ***bar*** / ***area*** use {@link DataVizCartesianChart}, while ***pie***
 * uses {@link DataVizPieChart}.
 */
export type DataVizChart = DataVizCartesianChart | DataVizPieChart;

export type DataVisualizationBlock = {
  /**
   * Available in surfaces: **Messages**
   *
   * * Docs: {@link https://docs.slack.dev/reference/block-kit/blocks/data-visualization-block View here}
   *
   * A ***data_visualization*** block displays data visually as a ***pie***, ***bar***, ***area***,
   * or ***line*** chart. Line, bar, and area charts plot one or more {@link DataVizSeries series}
   * against a shared set of categories; pie charts render a set of {@link DataVizSegment segments}.
   *
   * Added to Block Kit in Slack's 2026-06-16 release
   * ({@link https://docs.slack.dev/changelog/2026/06/16/block-kit-data-visualization-block changelog}).
   */
  type: "data_visualization";
  /**
   * A plain-text title rendered above the chart (as an ***h3***).
   */
  title?: string;
  /**
   * The chart definition. The shape depends on ***chart.type***.
   */
  chart: DataVizChart;
  /**
   * A string acting as a unique identifier for a block. If not specified, one will be generated.
   * Maximum length for this field is 255 characters.
   */
  block_id?: string;
};
