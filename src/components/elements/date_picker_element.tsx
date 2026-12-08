import { useEffect, useRef, useState } from "react";
import { preventEnterSubmit, useResettableState, decodeSlackText } from "../../utils";
import { useConfirm } from "../composition_objects/confirm_dialog";
import type { DatePickerElement as DatePickerElementType } from "../../types";
import { TextObject } from "../composition_objects";
import { ElementState, useElementState, useGlobalData } from "../../store";

type DatePickerElementProps = {
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
  data: DatePickerElementType;
};

export const DatePickerElement = (props: DatePickerElementProps) => {
  const { action_id, initial_date, focus_on_load, placeholder, confirm } = props.data;
  const initial = initial_date || "";
  const [value, setValue] = useResettableState(initial, initial);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { hooks } = useGlobalData();
  const entry = (v: string): ElementState => ({ type: "datepicker", selected_date: v || null });
  const publish = useElementState(props.block_id, action_id, entry(value));
  // Controlled: with confirm, the input keeps the previous value until the change is accepted.
  const apply = (next: string) => {
    setValue(next);
    publish(entry(next));
    hooks.onAction?.({
      type: "datepicker",
      block_id: props.block_id,
      action_id,
      selected_date: next,
    });
  };
  const [ask, confirm_dialog] = useConfirm(confirm, apply, JSON.stringify([action_id, initial]));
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
        onChange={(e) => ask(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={preventEnterSubmit}
        className={`w-full py-1 px-2 h-7 min-h-[28px] rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary focus:outline-none ${showPlaceholder ? "text-transparent" : "text-black-primary dark:text-dark-text-primary"}`}
        // blank label (Slack surveys use " ") → placeholder → default
        aria-label={
          props.label?.trim() || decodeSlackText(placeholder?.text ?? "").trim() || "Select a date"
        }
      />

      {confirm_dialog}
    </div>
  );
};
