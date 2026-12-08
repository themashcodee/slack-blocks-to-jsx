import { useEffect, useRef } from "react";
import { preventEnterSubmit, useResettableState } from "../../utils";
import { useConfirm } from "../composition_objects/confirm_dialog";
import type { DateTimePickerElement as DateTimePickerElementType } from "../../types";
import { ElementState, useElementState, useGlobalData } from "../../store";

type DateTimePickerElementProps = {
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
  data: DateTimePickerElementType;
};

const unixToDateAndTime = (timestamp?: number): { date: string; time: string } => {
  if (timestamp == null) return { date: "", time: "" };
  const d = new Date(timestamp * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
};

// Local time, the inverse of unixToDateAndTime. A time the local clock skips (a DST gap) does not
// round-trip and has no timestamp, so it is never reported as a different time than shown.
const toUnix = (date: string, time: string): number | null => {
  const ms = new Date(`${date}T${time}`).getTime();
  if (!date || !time || isNaN(ms)) return null;
  const unix = Math.floor(ms / 1000);
  const back = unixToDateAndTime(unix);
  return back.date === date && back.time === time ? unix : null;
};

export const DateTimePickerElement = (props: DateTimePickerElementProps) => {
  const { action_id, initial_date_time, focus_on_load, confirm } = props.data;
  // `unix` keeps the given timestamp exactly (seconds, DST-ambiguous times) until the user edits;
  // only an edit rebuilds it from the minute-precision inputs.
  const [{ date, time, unix }, setValue] = useResettableState(
    { ...unixToDateAndTime(initial_date_time), unix: initial_date_time ?? null },
    String(initial_date_time),
  );
  const dateRef = useRef<HTMLInputElement>(null);
  const name = props.label?.trim();
  const { hooks } = useGlobalData();
  const entry = (v: number | null): ElementState => ({
    type: "datetimepicker",
    selected_date_time: v,
  });
  const publish = useElementState(props.block_id, action_id, entry(unix));
  const apply = ({ date: next_date, time: next_time }: { date: string; time: string }) => {
    const selected_date_time = toUnix(next_date, next_time);
    setValue({ date: next_date, time: next_time, unix: selected_date_time });
    publish(entry(selected_date_time));
    // Slack only has a value once both halves are set
    if (selected_date_time !== null) {
      hooks.onAction?.({
        type: "datetimepicker",
        block_id: props.block_id,
        action_id,
        selected_date_time,
      });
    }
  };

  const [ask, confirm_dialog] = useConfirm(
    confirm,
    apply,
    JSON.stringify([action_id, initial_date_time]),
  );

  useEffect(() => {
    if (focus_on_load && dateRef.current) {
      dateRef.current.focus();
    }
  }, [focus_on_load]);

  return (
    <div
      id={action_id}
      className="flex items-center gap-2 text-small slack_blocks_to_jsx__datetime_picker_element"
    >
      <input
        ref={dateRef}
        type="date"
        value={date}
        onChange={(e) => ask({ date: e.target.value, time })}
        className="py-1 px-2 h-7 min-h-[28px] rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary text-black-primary focus:outline-none"
        aria-label={name ? `${name}, date` : "Select a date"}
        onKeyDown={preventEnterSubmit}
      />
      <input
        type="time"
        value={time}
        onChange={(e) => ask({ date, time: e.target.value })}
        className="py-1 px-2 h-7 min-h-[28px] rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary text-black-primary focus:outline-none"
        aria-label={name ? `${name}, time` : "Select a time"}
        onKeyDown={preventEnterSubmit}
      />

      {confirm_dialog}
    </div>
  );
};
