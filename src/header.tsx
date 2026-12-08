import { useEffect, useLayoutEffect, useState } from "react";
import { dateToTime } from "./utils";

type Props = {
  name: string;
  /** omitted: now, shown once mounted (the server clock is not the viewer's) */
  time?: Date;
};

const utcTime = (time: Date) => {
  const date = new Date(time);
  return isNaN(date.getTime()) ? "" : date.toISOString().slice(11, 16);
};

export const Header = (props: Props) => {
  const { name, time } = props;
  // Local to the viewer, which the server (another time zone) cannot know. The server and the
  // first client render agree on UTC, so hydration matches and static HTML keeps a time; once
  // mounted (a layout effect, before the first paint) it switches to the viewer's local time.
  const [mounted, setMounted] = useState(false);
  // decided per call: the server has no window, and tests may define one after import
  (typeof window === "undefined" ? useEffect : useLayoutEffect)(() => setMounted(true), []);

  return (
    <div className="flex gap-[5px] items-center w-full slack_blocks_to_jsx--header">
      <h3 className="font-black text-[15px] dark:text-dark-text-primary">{name}</h3>
      <div className="h-[14px] w-[27px] leading-[12.5px] py-[1px] px-[3px] uppercase text-[10px] text-black-primary/[0.7] bg-black-primary/[0.13] dark:text-dark-text-primary/[0.7] dark:bg-dark-text-primary/[0.13] font-semibold rounded-[2px] text-center">
        APP
      </div>
      <div className="text-xs text-black-secondary dark:text-dark-text-secondary uppercase leading-[17.6px]">
        {mounted ? dateToTime(time ?? new Date()) : time ? utcTime(time) : null}
      </div>
    </div>
  );
};
