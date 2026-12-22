import { Fragment, ReactElement, ReactNode, cloneElement, isValidElement } from "react";
import { BlockWrapper } from "../block_wrapper";
import { getBlockComponent } from "../components";
import type { MessageProps } from "../message";
import { merge_classes } from "../utils";
import { safeUrl } from "../utils/safe_url";
import { DateText } from "../utils/markdown_parser/sub_elements/date_text";
import { withGlobalData } from "./global_data";

export { drawsWithoutBrowser } from "./draws_without_browser";

export type ServerMessageProps = Pick<
  MessageProps,
  "blocks" | "className" | "data" | "style" | "unstyled" | "urlTransform"
> & {
  /** The server cannot know the viewer's system preference. */
  theme: "light" | "dark";
  /** Like `Message`'s hooks. What a hook returns is left alone, so it may hold client components. */
  hooks?: Omit<NonNullable<MessageProps["hooks"]>, "onAction">;
};

type Props = { children?: ReactNode };

/**
 * Turns the library's own components into plain elements right away, while the store is set: React
 * would call them later, after another message has replaced it.
 */
const draw = (node: ReactNode, from_host: WeakSet<object>): ReactNode => {
  if (Array.isArray(node)) return node.map((child) => draw(child, from_host));
  if (!isValidElement<Props>(node) || from_host.has(node) || node.type === DateText) return node;

  if (typeof node.type === "function") {
    const component = node.type as (props: Props) => ReactNode;
    const drawn = draw(component(node.props), from_host);
    return node.key === null ? drawn : <Fragment key={node.key}>{drawn}</Fragment>;
  }

  const { children } = node.props;
  if (children === undefined || children === null) return node;
  // Spread, so children React was told are static are not asked for keys.
  return Array.isArray(children)
    ? cloneElement(node as ReactElement, undefined, ...children.map((c) => draw(c, from_host)))
    : cloneElement(node as ReactElement, undefined, draw(children, from_host));
};

/**
 * `Message` without its wrapper, as a server component: the same HTML, and no JavaScript in the
 * browser. Check `drawsWithoutBrowser(blocks)` first; other blocks come out still.
 */
export const Message = (props: ServerMessageProps) => {
  const { blocks, className = "", data, hooks = {}, style, theme, unstyled = false } = props;
  const transform = props.urlTransform ?? safeUrl;
  const from_host = new WeakSet<object>();

  const marked_hooks = Object.fromEntries(
    Object.entries(hooks).map(([name, hook]) => [
      name,
      (input: unknown, ...rest: unknown[]) => {
        // A link hook wraps children of ours, which nothing would draw inside the host's element.
        const drawn_input =
          typeof input === "object" && input !== null && "children" in input
            ? { ...input, children: draw(input.children as ReactNode, from_host) }
            : input;
        const result = (hook as (...args: unknown[]) => ReactNode)(drawn_input, ...rest);
        if (typeof result === "object" && result !== null) from_host.add(result);
        return result;
      },
    ]),
  );

  const drawn = withGlobalData(
    {
      users: data?.users ?? [],
      channels: data?.channels ?? [],
      user_groups: data?.user_groups ?? [],
      hooks: marked_hooks,
      urlTransform: (url, kind) => (url ? transform(url, kind) : undefined),
    },
    () =>
      blocks.map((block, i) => {
        const element = getBlockComponent(block);
        if (!element) return null;
        return (
          <Fragment key={block.block_id ? `id:${block.block_id}` : i}>
            {draw(<BlockWrapper>{element}</BlockWrapper>, from_host)}
          </Fragment>
        );
      }),
  );

  return (
    <div
      id="slack_blocks_to_jsx"
      data-theme={theme}
      className={merge_classes([
        "slack_blocks_to_jsx relative flex gap-2 w-full max-w-[600px]",
        unstyled ? "styles_disabled" : "styles_enabled",
        className,
      ])}
      style={style}
    >
      <div className="flex flex-col w-full">
        <div className="slack_blocks_to_jsx--blocks">{drawn}</div>
      </div>
    </div>
  );
};
