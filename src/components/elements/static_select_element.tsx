import { useEffect, useMemo, useRef, useState } from "react";
import type { StaticSelectElement as StaticSelectElementType } from "../../types";
import { useGlobalData } from "../../store";
import { merge_classes, useResettableState } from "../../utils";
import { TextObject } from "../composition_objects/text_object";
import { ConfirmDialog } from "../composition_objects/confirm_dialog";

type TextObjectProps = {
  data: StaticSelectElementType;
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
};

export const StaticSelectElement = (props: TextObjectProps) => {
  const { action_id, options, confirm, focus_on_load, initial_option, option_groups, placeholder } =
    props.data;
  const [visible, setVisible] = useState(focus_on_load ?? false);
  const [search, setSearch] = useState("");
  const initial_value = initial_option && "value" in initial_option ? initial_option.value : "";
  const [selected, setSelected] = useResettableState(initial_value, initial_value);
  const [pendingValue, setPendingValue] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const { hooks } = useGlobalData();
  const root_ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Containment, not ids: a mousedown on an option's text used to close the popup before the
    // option's click could fire, and fixed ids collide between several selects.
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

  const allOptions = useMemo(() => {
    if (option_groups && option_groups.length > 0) {
      return option_groups.flatMap((group) => group.options);
    }
    return options;
  }, [options, option_groups]);

  const filteredOptions = allOptions.filter((option) => {
    return option.text.text.toLowerCase().includes(search.toLowerCase());
  });

  const selected_option = allOptions.find((option) => option.value === selected);

  const name = props.label ?? placeholder?.text ?? "Pick an option";

  // The query is transient: closing or choosing clears it so the committed selection shows again.
  const close = () => {
    setVisible(false);
    setSearch("");
  };

  const select = (value: string) => {
    close();
    setSelected(value);
    const option = allOptions.find((o) => o.value === value);
    hooks.onAction?.({
      type: "static_select",
      block_id: props.block_id,
      action_id,
      selected_option: option,
    });
  };

  const handleSelectOption = (value: string) => {
    if (confirm) {
      setPendingValue(value);
      setShowConfirm(true);
    } else {
      select(value);
    }
  };

  const handleConfirm = () => {
    setShowConfirm(false);
    select(pendingValue);
    setPendingValue("");
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setPendingValue("");
  };

  const renderOption = (option: (typeof allOptions)[number], key: string | number) => (
    <div
      key={key}
      role="option"
      aria-selected={option.value === selected}
      className="h-7 px-6 flex items-center select-none cursor-pointer hover:bg-blue-primary hover:text-white-primary dark:hover:bg-dark-link focus:bg-blue-primary focus:text-white-primary focus:outline-none"
      tabIndex={0}
      onClick={() => handleSelectOption(option.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelectOption(option.value);
        }
      }}
    >
      <TextObject data={option.text} />
    </div>
  );

  return (
    <>
      <div
        ref={root_ref}
        id={action_id}
        className="py-1 px-2 h-7 min-h-[28px] relative flex items-center justify-between rounded text-small w-[190px] border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary"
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
          className="w-full py-1 pr-7 focus:outline-none dark:bg-dark-bg-secondary dark:text-dark-text-primary"
          aria-label={`Search ${name}`}
        />

        {!search && (
          <div
            className={merge_classes([
              "absolute w-full h-full pointer-events-none flex items-center",
              selected_option
                ? "text-black-primary dark:text-dark-text-primary"
                : "text-black-primary.3 dark:text-dark-text-secondary",
            ])}
          >
            <TextObject
              data={
                selected_option?.text ??
                placeholder ?? {
                  type: "plain_text",
                  text: "Pick an option",
                }
              }
            />
          </div>
        )}

        <button
          type="button"
          className="absolute right-1 inset-y-0 flex justify-center items-center w-5 text-black-secondary dark:text-dark-text-secondary z-10"
          id="static_select_dropdown_button"
          aria-label={name}
          aria-haspopup="listbox"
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

        {/* After the trigger so Tab moves from the button into the open list. */}
        {visible && (
          <div
            className="absolute top-[24px] -left-3 bg-white-secondary dark:bg-dark-bg-secondary border border-gray-primary dark:border-dark-border rounded-[6px] shadow-custom_shadow-1 w-[322px] max-w-[322px] max-h-[240px] overflow-auto py-3 z-20"
            id="static_select_popup"
            role="listbox"
            aria-label={name}
          >
            <div className="flex flex-col">
              {option_groups && option_groups.length > 0
                ? option_groups.map((group, gi) => (
                    <div key={gi} role="group" aria-label={group.label.text}>
                      <div className="px-6 py-1 text-xs font-semibold text-black-secondary dark:text-dark-text-secondary uppercase">
                        <TextObject data={group.label} />
                      </div>
                      {group.options
                        .filter((option) =>
                          option.text.text.toLowerCase().includes(search.toLowerCase()),
                        )
                        .map((option, i) => renderOption(option, `${gi}-${i}`))}
                    </div>
                  ))
                : filteredOptions.map((option, i) => renderOption(option, i))}
            </div>
          </div>
        )}
      </div>

      {showConfirm && confirm && (
        <ConfirmDialog data={confirm} onConfirm={handleConfirm} onCancel={handleCancel} />
      )}
    </>
  );
};
