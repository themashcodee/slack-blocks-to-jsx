import { ReactNode } from "react";
import { SlackDateSubElement } from "../types";
import { useGlobalData } from "../../../store";
import { formatSlackDate } from "../../slack_date_format";
import { useMounted } from "../../use_mounted";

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

const DateText = (props: { timestamp: number; format: string; fallback: string }) => {
  const { timestamp, format, fallback } = props;
  // The server knows neither the viewer's time zone nor their clock, so until mounted the date is
  // absolute and in UTC, the same in the server's HTML and the browser's first render.
  const viewer_now = useMounted() ? new Date() : null;
  return <>{formatSlackDate(new Date(timestamp * 1000), format, fallback, viewer_now)}</>;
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
