import { useEffect, useRef, useState } from "react";
import type { DatePickerElement as DatePickerElementType } from "../../types";
import { TextObject } from "../composition_objects";
import { useElementState, useGlobalData } from "../../store";

type DatePickerElementProps = {
  block_id?: string;
  data: DatePickerElementType;
};

export const DatePickerElement = (props: DatePickerElementProps) => {
  const { action_id, initial_date, focus_on_load, placeholder } = props.data;
  const [value, setValue] = useState(initial_date || "");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { hooks } = useGlobalData();
  useElementState(props.block_id, action_id, { type: "datepicker", selected_date: value || null });
  const change = (next: string) => {
    setValue(next);
    hooks.onAction?.({
      type: "datepicker",
      block_id: props.block_id,
      action_id,
      selected_date: next,
    });
  };
  const showPlaceholder = !value && !!placeholder && !focused;

  useEffect(() => {
    if (focus_on_load && inputRef.current) {
      inputRef.current.focus();
    }
  }, [focus_on_load]);

  return (
    <div
      id={action_id}
      className="relative text-small w-[190px] slack_blocks_to_jsx__date_picker_element"
    >
      {showPlaceholder && placeholder && (
        <div className="absolute left-2 inset-y-0 flex items-center pointer-events-none text-black-primary.3 dark:text-dark-text-secondary">
          <TextObject data={placeholder} />
        </div>
      )}

      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => change(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`w-full py-1 px-2 h-7 min-h-[28px] rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary focus:outline-none ${showPlaceholder ? "text-transparent" : "text-black-primary dark:text-dark-text-primary"}`}
        aria-label="Select a date"
      />
    </div>
  );
};
