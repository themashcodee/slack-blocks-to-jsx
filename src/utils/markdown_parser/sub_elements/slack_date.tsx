import { ReactNode } from "react";
import { SlackDateSubElement } from "../types";
import { useGlobalData } from "../../../store";
import { DateText } from "./date_text";

type Props = {
  element: SlackDateSubElement;
};

export const SlackDate = (props: Props) => {
  const { element } = props;
  const { fallbackText, optionalLink, timestamp, tokenString } = element.value;
  const { hooks, urlTransform } = useGlobalData();
  const link = urlTransform(optionalLink, "link");

  if (hooks.date)
    return (
      <>
        {hooks.date({
          fallback: fallbackText,
          timestamp,
          format: tokenString,
          link: link ?? null,
        })}
      </>
    );

  return (
    <span className="slack_date">
      <WrapWithLink href={link}>
        <DateText timestamp={Number(timestamp)} format={tokenString} fallback={fallbackText} />
      </WrapWithLink>
    </span>
  );
};

// `href` is the already-filtered link: undefined when the date had no link or its URL was rejected.
const WrapWithLink = (props: { href: string | undefined; children: ReactNode }) => {
  const { hooks } = useGlobalData();

  if (props.href === undefined) return <>{props.children}</>;

  if (hooks.link) {
    return (
      <>
        {hooks.link({
          href: props.href,
          children: props.children,
          className: "text-blue-primary dark:text-dark-link",
          rel: "noopener noreferrer",
          target: "_blank",
        })}
      </>
    );
  }

  return (
    <a
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-primary dark:text-dark-link"
    >
      {props.children}
    </a>
  );
};
