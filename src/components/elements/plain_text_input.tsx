import type { PlainTextInputElement as PlainTextInputElementType } from "../../types";
import { useElementState, useGlobalData } from "../../store";
import { useResettableState } from "../../utils";
import { TextObject } from "../composition_objects/text_object";

type TextObjectProps = {
  data: PlainTextInputElementType;
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
};

export const PlaintTextInput = (props: TextObjectProps) => {
  const { action_id, initial_value, max_length, min_length, multiline, placeholder } = props.data;
  const [value, setValue] = useResettableState(initial_value || "", initial_value || "");
  const { hooks } = useGlobalData();
  useElementState(props.block_id, action_id, { type: "plain_text_input", value: value || null });

  const onChange = (next: string) => {
    setValue(next);
    hooks.onAction?.({
      type: "plain_text_input",
      block_id: props.block_id,
      action_id,
      value: next,
    });
  };

  const field_props = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
    minLength: min_length,
    maxLength: max_length,
    // Slack survey context fields use a blank label (" ") and put the prompt in the placeholder,
    // which is a visual overlay here, not a native placeholder: name the field from it.
    "aria-label": props.label?.trim() || placeholder?.text.trim() || "Write something",
  };

  return (
    <div
      id={action_id}
      className="relative text-small w-full slack_blocks_to_jsx__plain_text_input_element"
    >
      {!value && (
        <div
          className={
            multiline
              ? "absolute left-2 top-2 pointer-events-none text-black-primary.3 dark:text-dark-text-secondary"
              : "absolute left-2 inset-y-0 flex items-center pointer-events-none text-black-primary.3 dark:text-dark-text-secondary"
          }
        >
          <TextObject data={placeholder ?? { type: "plain_text", text: "Write something" }} />
        </div>
      )}

      {multiline ? (
        <textarea
          {...field_props}
          className="w-full focus:outline-none rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary p-2"
          style={{
            maxHeight: "200px",
            minHeight: "80px",
            height: "100px",
          }}
        ></textarea>
      ) : (
        <input
          {...field_props}
          // Enter dispatches nothing here (onAction already reports every change), and it must
          // not implicitly submit a <form> the host renders the preview in.
          // An IME uses Enter to commit its composition; leave that alone.
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault();
            }
          }}
          type="text"
          className="w-full py-1 px-2 h-7 min-h-[28px] rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary text-black-primary focus:outline-none"
        />
      )}
    </div>
  );
};
