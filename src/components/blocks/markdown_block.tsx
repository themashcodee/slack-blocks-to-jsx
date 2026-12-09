import * as React from "react";
import Markdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { MarkdownBlock } from "../../types";
import { useGlobalData } from "../../store";
import { useInstanceId } from "../../utils";
import { SlackEmoji } from "../../utils/markdown_parser/sub_elements/slack_emoji";
import { remarkSlackEmoji, SLACK_EMOJI_TAG } from "../../utils/remark_slack_emoji";

// SSR-stable and distinct per instance within one root (React 18+); nothing on React 17.
const useRenderId: () => string = (React as { useId?: () => string }).useId ?? (() => "");

type MarkdownBlockProps = {
  data: MarkdownBlock;
};

// Renders the placeholder emitted by remarkSlackEmoji through the same
// <SlackEmoji> component the mrkdwn parser uses (so custom/standard/alias/
// skin-tone emoji match). The emoji name comes from the hast node properties.
const MarkdownEmoji = ({ node }: { node?: { properties?: { name?: unknown } } }) => {
  const name = typeof node?.properties?.name === "string" ? node.properties.name : "";
  return <SlackEmoji element={{ type: "slack_emoji", value: name }} />;
};

// react-markdown's `Components` type only allows known HTML tag names as keys,
// so the custom `slack-emoji` element is registered through a cast.
const emojiComponents = { [SLACK_EMOJI_TAG]: MarkdownEmoji } as Components;

const FOOTNOTE_LABEL = "footnote-label";

export const MarkdownBlockComponent = (props: MarkdownBlockProps) => {
  const { text, block_id } = props.data;
  const { urlTransform } = useGlobalData();
  // Footnote ids must be unique per block on the page: two previews of the same markdown would
  // otherwise share them (react-markdown's default prefix is the same everywhere). In server
  // output, useId separates blocks within one root and the block_id separates roots; after mount
  // the instance id is page-unique.
  // ponytail: on React 17 (no useId), static output relies on block_id alone.
  const instance = useInstanceId();
  const render_id = useRenderId().replace(/[^\w-]/g, "");
  const prefix = `${instance ?? "user-content"}-${render_id ? `${render_id}-` : ""}${block_id ? `${block_id.length}-${block_id}-` : ""}`;

  // GFM gives every footnote section heading the same id ("footnote-label", not covered by
  // clobberPrefix) and points each footnote ref's aria-describedby at it, so both get the prefix.
  const label_id = (id: unknown) => (id === FOOTNOTE_LABEL ? `${prefix}${FOOTNOTE_LABEL}` : id);

  // TO MAKE SURE THE EMOJIS RENDER CORRECTLY AFTER \N
  const transformedText = text.replace(/\n/g, " \n ");

  return (
    <div
      id={block_id}
      className="mt-2 mb-1 text-primary text-black-primary dark:text-dark-text-primary slack_blocks_to_jsx__markdown_block"
    >
      <Markdown
        remarkPlugins={[remarkGfm, remarkSlackEmoji]}
        remarkRehypeOptions={{ clobberPrefix: prefix }}
        // Replaces react-markdown's own URL filter so markdown links and images follow the same
        // allowlist (and the same consumer override) as every other sink. The `a` renderer below
        // therefore receives an already-filtered `href`.
        urlTransform={(url, key) => urlTransform(url, key === "src" ? "image" : "link")}
        components={{
          ...emojiComponents,
          h1: ({ children }) => (
            <h1 className="text-header font-semibold text-black-primary dark:text-dark-text-primary mb-0.5">
              {children}
            </h1>
          ),
          // GFM's footnote section heading is screen-reader only, and footnote refs point at its id
          h2: ({ children, id, className }) => (
            <h2
              id={label_id(id) as string | undefined}
              className={
                className === "sr-only"
                  ? "sr-only"
                  : "text-header font-semibold text-black-primary dark:text-dark-text-primary mb-0.5"
              }
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-header font-semibold text-black-primary dark:text-dark-text-primary mb-0.5">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-semibold text-black-primary dark:text-dark-text-primary mb-0.5">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="font-semibold text-black-primary dark:text-dark-text-primary mb-0.5">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="font-semibold text-black-primary dark:text-dark-text-primary mb-0.5">
              {children}
            </h6>
          ),
          p: ({ children }) => <p className="mb-0.5">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-6 mb-0.5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-6 mb-0.5">{children}</ol>,
          li: ({ children, ...props }) => {
            const className = props.className;
            if (className === "task-list-item") {
              return <li className="list-none flex items-start gap-1">{children}</li>;
            }
            // the id is a footnote's target
            return (
              <li id={props.id} className="mb-0.5">
                {children}
              </li>
            );
          },
          input: ({ checked, ...props }) => {
            if (props.type === "checkbox") {
              return <input type="checkbox" checked={checked} readOnly className="mt-1 mr-1" />;
            }
            return <input {...props} />;
          },
          // Keeps the attributes markdown generated (a footnote ref's id, data-footnote-*, aria-*;
          // no raw HTML is parsed, so nothing else can arrive). An in-page link stays in the page.
          a: ({ node: _node, href, children, className: _className, ...generated }) => (
            <a
              {...generated}
              aria-describedby={label_id(generated["aria-describedby"]) as string | undefined}
              href={href}
              {...(href?.startsWith("#") ? {} : { target: "_blank", rel: "noreferrer noopener" })}
              className="text-blue-primary dark:text-dark-link hover:underline underline-offset-4"
            >
              {children}
            </a>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.includes("language-");
            if (isBlock) {
              return (
                <code className="slack_code block p-2 text-xs whitespace-pre-wrap break-words rounded-[3px] border border-black-primary/[0.13] dark:border-dark-code-border bg-black-primary/[0.04] dark:bg-dark-code-bg dark:text-dark-text-primary w-full my-1 font-mono">
                  {children}
                </code>
              );
            }
            return (
              <code className="slack_code_inline inline-block px-1 text-xs whitespace-pre-wrap break-words rounded-[3px] border border-black-primary/[0.13] dark:border-dark-code-border bg-black-primary/[0.04] dark:bg-dark-code-bg text-red-primary dark:text-dark-text-primary font-mono">
                {children}
              </code>
            );
          },
          pre: ({ children }) => <pre className="my-0.5">{children}</pre>,
          blockquote: ({ children }) => (
            <blockquote className="relative pl-4 my-0.5">{children}</blockquote>
          ),
          table: ({ children }) => (
            <table className="border-collapse my-1 w-full">{children}</table>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-black-primary/30 dark:border-dark-border">
              {children}
            </thead>
          ),
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => (
            <tr className="border-b border-black-primary/[0.13] dark:border-dark-border">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-2 py-1 text-left font-semibold border border-black-primary/[0.13] dark:border-dark-border">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-2 py-1 border border-black-primary/[0.13] dark:border-dark-border">
              {children}
            </td>
          ),
          hr: () => <hr className="border-black-primary/[0.13] dark:border-dark-border my-1" />,
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          del: ({ children }) => <del className="line-through">{children}</del>,
        }}
      >
        {transformedText}
      </Markdown>
    </div>
  );
};
