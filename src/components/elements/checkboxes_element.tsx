import { useEffect, useRef } from "react";
import type { CheckboxesElement as CheckboxesElementType } from "../../types";
import { useElementState, useGlobalData } from "../../store";
import { knownOption, useResettableState } from "../../utils";
import { TextObject } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type TextObjectProps = {
  /** the parent input block's label: names the group */
  label?: string;
  data: CheckboxesElementType;
  block_id?: string;
};

export const CheckboxesElement = (props: TextObjectProps) => {
  const { action_id, options, focus_on_load, initial_options, confirm } = props.data;
  const initial_values = initial_options ? initial_options.map((option) => option.value) : [];
  const [stored, setSelected] = useResettableState(initial_values, JSON.stringify(initial_values));
  // A removed option is dropped for good (as in multi_static_select), so it cannot come back
  // selected if the host restores it later.
  const selected = stored.filter((v) => options.some((option) => option.value === v));
  if (selected.length !== stored.length) setSelected(selected);
  const { hooks } = useGlobalData();
  const input_ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focus_on_load) input_ref.current?.focus();
  }, [focus_on_load]);

  // Runs with the current render's options, selection and hooks, also when a confirm is
  // accepted later: a change the host made impossible meanwhile is dropped, not reported.
  const apply = ({ value, checked }: { value: string; checked: boolean }) => {
    if (!options.some((option) => option.value === value)) return;
    if (checked === selected.includes(value)) return;
    const next = checked ? [...selected, value] : selected.filter((v) => v !== value);
    setSelected(next);
    publish(entry(next));
    hooks.onAction?.({ block_id: props.block_id, action_id, ...entry(next) });
  };
  const entry = (values: string[]) => ({
    type: "checkboxes",
    selected_options: values.flatMap((v) =>
      options.filter((option) => option.value === v).map(knownOption),
    ),
  });
  const publish = useElementState(props.block_id, action_id, entry(selected));
  const [ask, confirm_dialog] = useConfirm(
    confirm,
    apply,
    JSON.stringify([action_id, initial_values]),
  );

  return (
    <>
      <div id={action_id} className="my-1 flex w-full slack_blocks_to_jsx__checkboxes_element">
        <fieldset
          className="flex flex-col gap-2"
          aria-label={props.label?.trim() || "Choose options"}
        >
          {options.map((option, i) => {
            const { text, value, description } = option;

            return (
              // The label wraps its input, so it needs no id/htmlFor that could collide with
              // another block or mounted view.
              <label key={i} className="flex cursor-pointer items-baseline gap-3 select-none">
                <div>
                  <input
                    type="checkbox"
                    ref={i === 0 ? input_ref : undefined}
                    checked={selected.includes(value)}
                    onChange={(e) => ask({ value, checked: e.target.checked })}
                  />
                </div>

                <div>
                  <TextObject data={text} />
                  {description && (
                    <TextObject
                      className="text-black-secondary dark:text-dark-text-secondary"
                      data={description}
                    />
                  )}
                </div>
              </label>
            );
          })}
        </fieldset>
      </div>

      {confirm_dialog}
    </>
  );
};
