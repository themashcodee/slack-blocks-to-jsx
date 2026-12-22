import type { Block } from "../types";

/** Everything these draw is markup; every other type keeps state or handles events. */
const STILL_BLOCKS = new Set([
  "alert",
  "card",
  "container",
  "context",
  "divider",
  "file",
  "header",
  "layout",
  "markdown",
  "plan",
  "rich_text",
  "section",
  "table",
  "task_card",
]);

const STILL_ELEMENTS = new Set(["image", "mrkdwn", "plain_text", "url"]);

const isTyped = (value: unknown): value is { type: string } =>
  typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";

const isStill = (value: unknown): boolean => {
  if (Array.isArray(value)) return value.every(isStill);
  if (typeof value !== "object" || value === null) return true;
  if ("is_collapsible" in value && value.is_collapsible) return false;
  // Rich text only holds text, links and mentions.
  if (isTyped(value) && value.type === "rich_text") return true;
  if (isTyped(value) && !STILL_BLOCKS.has(value.type) && !STILL_ELEMENTS.has(value.type)) {
    return false;
  }
  return Object.values(value).every(isStill);
};

/**
 * Whether the server entry draws these blocks in full. When it does not (buttons, menus, inputs, a
 * carousel, an image or video that folds), render them with the browser `Message` instead.
 */
export const drawsWithoutBrowser = (blocks: Block[]): boolean =>
  blocks.every((block) => STILL_BLOCKS.has(block.type) && isStill(block));
