import { formatSlackDate } from "../../slack_date_format";
import { useMounted } from "../../use_mounted";

type Props = { timestamp: number; format: string; fallback: string };

/** A file of its own: the server entry leaves it to the browser, and nothing else of a still message. */
export const DateText = (props: Props) => {
  const { timestamp, format, fallback } = props;
  // The server knows neither the viewer's time zone nor their clock, so until mounted the date is
  // absolute and in UTC, the same in the server's HTML and the browser's first render.
  const viewer_now = useMounted() ? new Date() : null;
  return <>{formatSlackDate(new Date(timestamp * 1000), format, fallback, viewer_now)}</>;
};
