import { useEffect, useRef, useState } from "react";
import type { MultiStaticSelectElement as MultiStaticSelectElementType } from "../../types";
import { useGlobalData } from "../../store";
import { useResettableState } from "../../utils";
import { TextObject } from "../composition_objects";
import { useConfirm } from "../composition_objects/confirm_dialog";

type MultiStaticSelectElementProps = {
  data: MultiStaticSelectElementType;
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
};

export const MultiStaticSelectElement = (props: MultiStaticSelectElementProps) => {
  const {
    action_id,
    options,
    option_groups,
    initial_options,
    focus_on_load,
    placeholder,
    max_selected_items,
    confirm,
  } = props.data;
  const [visible, setVisible] = useState(focus_on_load ?? false);
  const initial_values = initial_options ? initial_options.map((opt) => opt.value) : [];
  const [stored, setSelected] = useResettableState<string[]>(
    initial_values,
    JSON.stringify(initial_values),
  );
  const [search, setSearch] = useState("");
  const { hooks } = useGlobalData();
  const root_ref = useRef<HTMLDivElement>(null);
  const [ask, confirm_dialog] = useConfirm(confirm);

  useEffect(() => {
    // Containment, not ids: see static_select_element.tsx.
    const handleClickOutside = (e: MouseEvent) => {
      if (!root_ref.current?.contains(e.target as Node)) {
        setVisible(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const allOptions = option_groups ? option_groups.flatMap((group) => group.options) : options;

  // The host may rebuild the options or lower max_selected_items without touching
  // initial_options: drop picks that no longer exist or no longer fit, for good.
  const selected = stored
    .filter((v) => allOptions.some((option) => option.value === v))
    .slice(0, max_selected_items || undefined);
  if (selected.length !== stored.length) setSelected(selected);

  const name = props.label ?? placeholder?.text ?? "Select options";

  const close = () => {
    setVisible(false);
    setSearch("");
  };

  const filteredOptions = allOptions.filter((option) =>
    option.text.text.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleOption = (value: string) => {
    let next: string[];
    if (selected.includes(value)) {
      next = selected.filter((v) => v !== value);
    } else {
      if (max_selected_items && selected.length >= max_selected_items) return;
      next = [...selected, value];
    }
    ask(() => {
      setSelected(next);
      hooks.onAction?.({
        type: "multi_static_select",
        block_id: props.block_id,
        action_id,
        selected_options: next.flatMap((v) => allOptions.filter((option) => option.value === v)),
      });
    });
  };

  return (
    <div
      ref={root_ref}
      id={action_id}
      className="py-1 px-2 h-7 min-h-[28px] relative flex items-center justify-between rounded text-small w-[190px] border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary slack_blocks_to_jsx__multi_static_select_element"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <input
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.currentTarget.value);
          setVisible(true);
        }}
        onClick={() => setVisible(true)}
        className="w-full py-1 pr-7 focus:outline-none dark:bg-dark-bg-secondary dark:text-dark-text-primary"
        aria-label={`Search ${name}`}
      />

      {!search && (
        <div className="absolute w-full h-full pointer-events-none flex items-center text-black-primary.3 dark:text-dark-text-secondary">
          {selected.length > 0 ? (
            <span className="text-black-primary dark:text-dark-text-primary">
              {selected.length} selected
            </span>
          ) : (
            <TextObject
              data={
                placeholder ?? {
                  type: "plain_text",
                  text: "Select options",
                }
              }
            />
          )}
        </div>
      )}

      <button
        type="button"
        className="absolute right-1 inset-y-0 flex justify-center items-center w-5 text-black-secondary dark:text-dark-text-secondary z-10"
        id="static_select_dropdown_button"
        aria-label={name}
        aria-haspopup="true"
        aria-expanded={visible}
        onClick={() => (visible ? close() : setVisible(true))}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="3"
          stroke="currentColor"
          className="w-3 h-3"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* After the trigger so Tab moves from the button into the open list. Native checkboxes
          carry the option semantics (name from the label, checked state, Space toggles). */}
      {visible && (
        <div
          className="absolute top-[24px] -left-3 bg-white-secondary dark:bg-dark-bg-secondary border border-gray-primary dark:border-dark-border rounded-[6px] shadow-custom_shadow-1 w-[322px] max-w-[322px] max-h-[240px] overflow-auto py-3 z-20"
          id="static_select_popup"
          role="group"
          aria-label={name}
        >
          <div className="flex flex-col">
            {filteredOptions.map((option, i) => (
              <label
                key={i}
                className="h-7 px-6 flex items-center gap-2 select-none cursor-pointer hover:bg-blue-primary hover:text-white-primary dark:hover:bg-dark-link"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={() => toggleOption(option.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      toggleOption(option.value);
                    }
                  }}
                  className="shrink-0"
                />
                <TextObject data={option.text} />
              </label>
            ))}
          </div>
        </div>
      )}

      {confirm_dialog}
    </div>
  );
};
