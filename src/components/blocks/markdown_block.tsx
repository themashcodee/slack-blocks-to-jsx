import { Fragment, ReactNode, useMemo } from "react";
import type { ListItem } from "@yozora/ast";
import { MarkdownBlock } from "../../types";
import { useGlobalData } from "../../store";
import { MarkdownBlockNode, parseMarkdownBlock } from "../../utils";
import {
  SlackBroadcast,
  SlackChannelMention,
  SlackEmoji,
  SlackUserGroupMention,
  SlackUserMention,
} from "../../utils/markdown_parser/sub_elements";

type MarkdownBlockProps = {
  data: MarkdownBlock;
};

const HEADING_CLASS =
  "mt-4 first:mt-0 mb-1 leading-[22.5px] text-black-primary dark:text-dark-text-primary";

const BLOCKS_IN_ITEM = new Set([
  "blockquote",
  "code",
  "definition",
  "heading",
  "list",
  "paragraph",
  "table",
  "thematicBreak",
]);

/** Slack shows a newline in the source as a line break. */
const withLineBreaks = (text: string) =>
  text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));

/** Slack draws a quote inside a quote as part of the outer one. */
const withoutQuotes = (node: MarkdownBlockNode): MarkdownBlockNode[] =>
  node.type === "blockquote"
    ? (node.children as MarkdownBlockNode[]).flatMap(withoutQuotes)
    : [node];

const isComment = (node: { type: string; value?: string }) =>
  node.type === "html" && !!node.value?.startsWith("<!--");

export const MarkdownBlockComponent = (props: MarkdownBlockProps) => {
  const { text, block_id } = props.data;
  const { urlTransform } = useGlobalData();
  const { nodes, definitions } = useMemo(() => parseMarkdownBlock(text), [text]);

  const renderLink = (key: number, url: string, children: ReactNode) => {
    const href = urlTransform(url, "link");
    return (
      <a
        key={key}
        href={href}
        {...(href?.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer noopener" })}
        className="text-blue-primary dark:text-dark-link hover:underline underline-offset-4"
      >
        {children}
      </a>
    );
  };

  const renderAll = (children: unknown[]) => (children as MarkdownBlockNode[]).map(render);

  // Slack keeps an item's paragraphs and code in one run of text, a line break apart. The text of
  // a tight item comes without a paragraph around it.
  const renderItem = ({ children, status }: ListItem) => {
    const lines: (MarkdownBlockNode | MarkdownBlockNode[])[] = [];
    for (const node of children as MarkdownBlockNode[]) {
      const last = lines[lines.length - 1];
      if (BLOCKS_IN_ITEM.has(node.type)) lines.push(node);
      else if (Array.isArray(last)) last.push(node);
      else lines.push([node]);
    }

    const textOf = (line: (typeof lines)[number]) => {
      if (Array.isArray(line)) return renderAll(line);
      if (line.type === "paragraph") return renderAll(line.children);
      if (line.type === "code") return withLineBreaks(line.value.replace(/\n$/, ""));
      return null;
    };
    return lines.map((line, i) => {
      const text = textOf(line);
      if (!text) return render(line as MarkdownBlockNode, i);
      return (
        <Fragment key={i}>
          {i > 0 && textOf(lines[i - 1]!) && <br />}
          {status === "done" ? <s>{text}</s> : text}
        </Fragment>
      );
    });
  };

  const render = (node: MarkdownBlockNode, key: number): ReactNode => {
    switch (node.type) {
      case "text":
        return <Fragment key={key}>{withLineBreaks(node.value)}</Fragment>;
      case "html":
        // tags show as typed, comments don't show
        return isComment(node) ? null : <Fragment key={key}>{withLineBreaks(node.value)}</Fragment>;
      case "break":
        return <br key={key} />;
      case "strong":
        return (
          <strong key={key} className="font-semibold">
            {renderAll(node.children)}
          </strong>
        );
      case "emphasis":
        return (
          <em key={key} className="italic">
            {renderAll(node.children)}
          </em>
        );
      case "delete":
        return (
          <del key={key} className="line-through">
            {renderAll(node.children)}
          </del>
        );
      case "inlineCode":
        return (
          <code
            key={key}
            className="slack_code_inline inline-block px-1 text-xs whitespace-pre-wrap break-words rounded-[3px] border border-black-primary/[0.13] dark:border-dark-code-border bg-black-primary/[0.04] dark:bg-dark-code-bg text-red-primary dark:text-dark-text-primary font-mono"
          >
            {node.value}
          </code>
        );
      case "link":
        return renderLink(key, node.url, renderAll(node.children));
      case "linkReference":
        return renderLink(key, definitions.get(node.identifier) ?? "", renderAll(node.children));
      // Slack doesn't load images here, it links to them
      case "image":
        return renderLink(key, node.url, node.alt || node.url);
      case "imageReference": {
        const url = definitions.get(node.identifier) ?? "";
        return renderLink(key, url, node.alt || url);
      }
      case "slack_emoji":
        return <SlackEmoji key={key} element={node} />;
      case "slack_user_mention":
        return <SlackUserMention key={key} element={node} />;
      case "slack_channel_mention":
        return <SlackChannelMention key={key} element={node} />;
      case "slack_user_group_mention":
        return <SlackUserGroupMention key={key} element={node} />;
      case "slack_broadcast":
        return <SlackBroadcast key={key} element={node} />;

      case "paragraph":
        return node.children.every(isComment) ? null : (
          <p key={key} className="mb-2 last:mb-0">
            {renderAll(node.children)}
          </p>
        );
      case "heading": {
        const Heading = `h${node.depth}` as const;
        const size = node.depth === 1 ? "text-header" : "text-primary";
        const weight = node.depth <= 2 ? "font-black" : "font-bold";
        return (
          <Heading key={key} className={`${size} ${weight} ${HEADING_CLASS}`}>
            {renderAll(node.children)}
          </Heading>
        );
      }
      case "blockquote":
        return (
          <blockquote key={key} className="relative pl-4 my-1">
            {(node.children as MarkdownBlockNode[]).flatMap(withoutQuotes).map(render)}
          </blockquote>
        );
      case "code":
        return (
          <pre key={key} className="my-0.5">
            <code className="slack_code block p-2 text-xs whitespace-pre-wrap break-words rounded-[3px] border border-black-primary/[0.13] dark:border-dark-code-border bg-black-primary/[0.04] dark:bg-dark-code-bg dark:text-dark-text-primary w-full my-1 font-mono">
              {node.value.replace(/\n$/, "")}
            </code>
          </pre>
        );
      case "thematicBreak":
        return (
          <hr key={key} className="border-black-primary/[0.13] dark:border-dark-border my-2" />
        );
      case "list": {
        const className = "pl-7 mb-2 last:mb-0";
        const items = renderAll(node.children);
        return node.ordered ? (
          <ol
            key={key}
            start={node.start === 1 ? undefined : node.start}
            className={`list-decimal ${className}`}
          >
            {items}
          </ol>
        ) : (
          <ul key={key} className={`list-disc ${className}`}>
            {items}
          </ul>
        );
      }
      case "listItem": {
        if (!node.status) return <li key={key}>{renderItem(node)}</li>;
        return (
          <li key={key} className="list-none flex items-start gap-1 -ml-6">
            <input
              type="checkbox"
              checked={node.status === "done"}
              readOnly
              className="mt-1 mr-1"
            />
            <div>{renderItem(node)}</div>
          </li>
        );
      }
      case "table": {
        const [head, ...body] = node.children;
        const align = (i: number) =>
          ({ center: "text-center", right: "text-right", left: "text-left" })[
            node.columns[i]?.align ?? "left"
          ];
        return (
          <table key={key} className="border-collapse my-1 w-full">
            <thead className="border-b border-black-primary/30 dark:border-dark-border">
              <tr className="border-b border-black-primary/[0.13] dark:border-dark-border">
                {head?.children.map((cell, i) => (
                  <th
                    key={i}
                    className={`px-2 py-1 font-semibold border border-black-primary/[0.13] dark:border-dark-border ${align(i)}`}
                  >
                    {renderAll(cell.children)}
                  </th>
                ))}
              </tr>
            </thead>
            {body.length > 0 && (
              <tbody>
                {body.map((row, r) => (
                  <tr
                    key={r}
                    className="border-b border-black-primary/[0.13] dark:border-dark-border"
                  >
                    {row.children.map((cell, i) => (
                      <td
                        key={i}
                        className={`px-2 py-1 border border-black-primary/[0.13] dark:border-dark-border ${align(i)}`}
                      >
                        {renderAll(cell.children)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        );
      }
      default:
        // a definition only names a url for the references to it
        return null;
    }
  };

  return (
    <div
      id={block_id}
      className="mt-2 mb-1 text-primary text-black-primary dark:text-dark-text-primary slack_blocks_to_jsx__markdown_block"
    >
      {nodes.map(render)}
    </div>
  );
};
