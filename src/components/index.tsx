import { ReactNode } from "react";
import { Block, Element } from "../types";

import {
  Actions,
  Alert,
  AuthProvider,
  Card,
  Carousel,
  Container,
  Context,
  ContextActions,
  DataTable,
  DataVisualization,
  Divider,
  File,
  Header,
  Image,
  Input,
  Layout,
  MarkdownBlockComponent,
  Plan,
  Question,
  RichText,
  Section,
  Table,
  TaskCard,
  Video,
} from "./blocks";
import {
  ButtonElement,
  CheckboxesElement,
  ImageElement,
  PlaintTextInput,
  UsersSelectElement,
  DatePickerElement,
  TimePickerElement,
  DateTimePickerElement,
  EmailInputElement,
  UrlInputElement,
  NumberInputElement,
  RadioButtonsElement,
  OverflowMenuElement,
  StaticSelectElement,
  ExternalSelectElement,
  ConversationsSelectElement,
  ChannelsSelectElement,
  MultiStaticSelectElement,
  MultiExternalSelectElement,
  MultiUsersSelectElement,
  MultiConversationsSelectElement,
  MultiChannelsSelectElement,
  FeedbackButtonsElement,
  IconButtonElement,
  FileInputElement,
  RichTextInputElement,
  UrlSourceElement,
  WorkflowButtonElement,
} from "./elements";

export const getBlockComponent = (block: Block): ReactNode => {
  if (block.type === "divider") return <Divider data={block} />;
  if (block.type === "section") return <Section data={block} />;
  if (block.type === "image") return <Image data={block} />;
  if (block.type === "context") return <Context data={block} />;
  if (block.type === "actions") return <Actions data={block} />;
  if (block.type === "context_actions") return <ContextActions data={block} />;
  if (block.type === "file") return <File data={block} />;
  if (block.type === "header") return <Header data={block} />;
  if (block.type === "input") return <Input data={block} />;
  if (block.type === "video") return <Video data={block} />;
  if (block.type === "rich_text") return <RichText data={block} />;
  if (block.type === "table") return <Table data={block} />;
  if (block.type === "markdown") return <MarkdownBlockComponent data={block} />;
  if (block.type === "plan") return <Plan data={block} />;
  if (block.type === "question") return <Question data={block} />;
  if (block.type === "task_card") return <TaskCard data={block} />;
  if (block.type === "alert") return <Alert data={block} />;
  if (block.type === "card") return <Card data={block} />;
  if (block.type === "carousel") return <Carousel data={block} />;
  if (block.type === "container") return <Container data={block} />;
  if (block.type === "data_visualization") return <DataVisualization data={block} />;
  if (block.type === "data_table") return <DataTable data={block} />;
  if (block.type === "layout") return <Layout data={block} />;
  if (block.type === "auth_provider") return <AuthProvider data={block} />;

  return null;
};

/**
 * React key for an element in a list of siblings: its `action_id` (unique within a block), so a
 * reorder or replacement never hands one element's local state to another; position otherwise.
 * Prefixed so an action_id such as "2" cannot collide with a positional key.
 */
export const elementKey = (element: Element, index: number) => {
  const action_id = "action_id" in element ? element.action_id : undefined;
  return action_id ? `id:${action_id}` : index;
};

/**
 * @param block_id - the parent block's `block_id`, reported in `hooks.onAction` payloads
 * @param label - the parent input block's label text, used as the element's accessible name
 */
export const getElementComponent = (
  element: Element,
  block_id?: string,
  label?: string,
): ReactNode => {
  if (element.type === "button") return <ButtonElement data={element} block_id={block_id} />;
  if (element.type === "checkboxes")
    return <CheckboxesElement data={element} block_id={block_id} label={label} />;
  if (element.type === "image") return <ImageElement data={element} />;
  if (element.type === "plain_text_input")
    return <PlaintTextInput data={element} block_id={block_id} label={label} />;
  if (element.type === "users_select") return <UsersSelectElement data={element} />;
  if (element.type === "datepicker")
    return <DatePickerElement data={element} block_id={block_id} label={label} />;
  if (element.type === "timepicker")
    return <TimePickerElement data={element} block_id={block_id} label={label} />;
  if (element.type === "datetimepicker")
    return <DateTimePickerElement data={element} block_id={block_id} label={label} />;
  if (element.type === "email_text_input")
    return <EmailInputElement data={element} block_id={block_id} label={label} />;
  if (element.type === "url_text_input")
    return <UrlInputElement data={element} block_id={block_id} label={label} />;
  if (element.type === "number_input")
    return <NumberInputElement data={element} block_id={block_id} label={label} />;
  if (element.type === "radio_buttons")
    return <RadioButtonsElement data={element} block_id={block_id} label={label} />;
  if (element.type === "overflow")
    return <OverflowMenuElement data={element} block_id={block_id} />;
  if (element.type === "static_select")
    return <StaticSelectElement data={element} block_id={block_id} label={label} />;
  if (element.type === "external_select") return <ExternalSelectElement data={element} />;
  if (element.type === "conversations_select") return <ConversationsSelectElement data={element} />;
  if (element.type === "channels_select") return <ChannelsSelectElement data={element} />;
  if (element.type === "multi_static_select")
    return <MultiStaticSelectElement data={element} block_id={block_id} label={label} />;
  if (element.type === "multi_external_select")
    return <MultiExternalSelectElement data={element} />;
  if (element.type === "multi_users_select") return <MultiUsersSelectElement data={element} />;
  if (element.type === "multi_conversations_select")
    return <MultiConversationsSelectElement data={element} />;
  if (element.type === "multi_channels_select")
    return <MultiChannelsSelectElement data={element} />;
  if (element.type === "feedback_buttons") return <FeedbackButtonsElement data={element} />;
  if (element.type === "icon_button") return <IconButtonElement data={element} />;
  if (element.type === "file_input") return <FileInputElement data={element} />;
  if (element.type === "rich_text_input") return <RichTextInputElement data={element} />;
  if (element.type === "url") return <UrlSourceElement data={element} />;
  if (element.type === "workflow_button") return <WorkflowButtonElement data={element} />;

  return null;
};
