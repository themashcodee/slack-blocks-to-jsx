import { useEffect, useMemo, useRef, useState } from "react";
import type { StaticSelectElement as StaticSelectElementType } from "../../types";
import { useElementState, useGlobalData } from "../../store";
import {
  merge_classes,
  preventEnterSubmit,
  useResettableState,
  isEventInside,
  decodeSlackText,
  knownOption,
} from "../../utils";
import { PlainText } from "../composition_objects/text_object";
import { useConfirm } from "../composition_objects/confirm_dialog";

type TextObjectProps = {
  data: StaticSelectElementType;
  block_id?: string;
  /** the parent input block's label, used as the accessible name */
  label?: string;
};

export const StaticSelectElement = (props: TextObjectProps) => {
  const {
    action_id,
    options,
    confirm,
    focus_on_load,
    initial_option,
    option_groups,
    placeholder,
    show_search_input = true,
  } = props.data;
  const [visible, setVisible] = useState(focus_on_load ?? false);
  const [search, setSearch] = useState("");
  const initial_value = initial_option && "value" in initial_option ? initial_option.value : "";
  const [stored, setSelected] = useResettableState(initial_value, initial_value);
  const { hooks } = useGlobalData();
  const root_ref = useRef<HTMLDivElement>(null);
  const trigger_ref = useRef<HTMLButtonElement>(null);
  const search_ref = useRef<HTMLInputElement>(null);

  // focus_on_load opens the popup (initial `visible`) and puts keyboard focus in its search field,
  // or on the trigger when there is none
  useEffect(() => {
    if (focus_on_load) (search_ref.current ?? trigger_ref.current)?.focus();
  }, [focus_on_load]);

  // A query typed before the host removed the search field would keep filtering with no way to clear it.
  useEffect(() => {
    if (!show_search_input) setSearch("");
  }, [show_search_input]);

  useEffect(() => {
    // Containment, not ids: a mousedown on an option's text used to close the popup before the
    // option's click could fire, and fixed ids collide between several selects.
    const handleClickOutside = (e: MouseEvent) => {
      if (!isEventInside(e, root_ref.current)) {
        setVisible(false);
        setSearch("");
      }
    };

    // the document the element lives in: a preview rendered into an iframe has its own
    const doc = root_ref.current?.ownerDocument ?? document;
    doc.addEventListener("mousedown", handleClickOutside);

    return () => {
      doc.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const allOptions = useMemo(() => {
    if (option_groups && option_groups.length > 0) {
      return option_groups.flatMap((group) => group.options);
    }
    return options ?? [];
  }, [options, option_groups]);

  // A removed option is dropped for good, so it cannot come back selected if restored later.
  const selected = allOptions.some((o) => o.value === stored) ? stored : "";
  if (selected !== stored) setSelected(selected);

  const filteredOptions = allOptions.filter((option) => {
    return decodeSlackText(option.text.text).toLowerCase().includes(search.toLowerCase());
  });

  const selected_option = allOptions.find((option) => option.value === selected);
  const publish = useElementState(props.block_id, action_id, {
    type: "static_select",
    selected_option: selected_option ? knownOption(selected_option) : null,
  });

  // A blank label (Slack surveys use " ") is no accessible name; fall back to the placeholder.
  const name =
    props.label?.trim() || decodeSlackText(placeholder?.text ?? "").trim() || "Pick an option";

  // The query is transient: closing or choosing clears it so the committed selection shows again.
  // `refocus` when the focused node (an option, Escape inside the popup, the confirm dialog) is
  // about to unmount, so keyboard focus lands on the trigger instead of the document body.
  const close = (refocus = false) => {
    setVisible(false);
    setSearch("");
    if (refocus) trigger_ref.current?.focus();
  };

  // Runs with the current render's options and hooks, also when a confirm is accepted later:
  // an option the host removed meanwhile is dropped, not reported.
  const select = (value: string) => {
    close(true);
    const option = allOptions.find((o) => o.value === value);
    if (!option) return;
    setSelected(value);
    publish({ type: "static_select", selected_option: knownOption(option) });
    hooks.onAction?.({
      type: "static_select",
      block_id: props.block_id,
      action_id,
      selected_option: knownOption(option),
    });
  };
  const [ask, confirm_dialog] = useConfirm(
    confirm,
    select,
    JSON.stringify([action_id, initial_value]),
  );

  // Native buttons: Tab moves between them, Enter/Space choose. No listbox role, since there is
  // no arrow-key navigation to back it up.
  // Option text is plain_text only: render it literally (PlainText), never as mrkdwn, so a
  // URL-shaped label cannot put a link inside the option button.
  const renderOption = (option: (typeof allOptions)[number], key: string | number) => (
    <button
      type="button"
      key={key}
      aria-current={option.value === selected ? "true" : undefined}
      className="w-full text-left h-7 px-6 flex items-center select-none cursor-pointer hover:bg-blue-primary hover:text-white-primary dark:hover:bg-dark-link focus:bg-blue-primary focus:text-white-primary focus:outline-none"
      // Close and focus the trigger first: the option unmounts, and the confirm dialog (rendered
      // outside the select) must return focus to something that still exists.
      onClick={() => {
        close(true);
        ask(option.value);
      }}
    >
      <PlainText data={option.text} />
    </button>
  );

  return (
    <>
      <div
        ref={root_ref}
        id={action_id}
        className="py-1 px-2 h-7 min-h-[28px] relative flex items-center justify-between rounded text-small w-[190px] border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary"
        // Tab past the last option moves focus out: the popup closes with it. Only a real focus
        // destination counts; a click elsewhere is the mousedown listener's.
        onBlur={(e) => {
          if (visible && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node))
            close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && visible) {
            // an open popup consumes Escape; once closed, Escape is the host's again
            e.preventDefault();
            e.stopPropagation();
            close(true);
          }
        }}
      >
        {show_search_input && (
          <input
            ref={search_ref}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.currentTarget.value);
              setVisible(true);
            }}
            // Enter has no action here; never let it submit a host form
            onKeyDown={preventEnterSubmit}
            className="w-full py-1 pr-7 focus:outline-none dark:bg-dark-bg-secondary dark:text-dark-text-primary"
            aria-label={`Search ${name}`}
          />
        )}

        {!search && (
          <div
            className={merge_classes([
              "absolute w-full h-full pointer-events-none flex items-center",
              selected_option
                ? "text-black-primary dark:text-dark-text-primary"
                : "text-black-primary.3 dark:text-dark-text-secondary",
            ])}
          >
            <PlainText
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
          className={merge_classes([
            "absolute right-1 inset-y-0 flex items-center text-black-secondary dark:text-dark-text-secondary z-10",
            // without a search field, the whole control opens the list
            show_search_input ? "justify-center w-5" : "justify-end left-0 pr-1",
          ])}
          id="static_select_dropdown_button"
          ref={trigger_ref}
          aria-label={name}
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
            role="group"
            aria-label={name}
          >
            <div className="flex flex-col">
              {option_groups && option_groups.length > 0
                ? option_groups.map((group, gi) => (
                    <div key={gi} role="group" aria-label={decodeSlackText(group.label.text)}>
                      <div className="px-6 py-1 text-xs font-semibold text-black-secondary dark:text-dark-text-secondary uppercase">
                        <PlainText data={group.label} />
                      </div>
                      {group.options
                        .filter((option) =>
                          decodeSlackText(option.text.text)
                            .toLowerCase()
                            .includes(search.toLowerCase()),
                        )
                        .map((option, i) => renderOption(option, `${gi}-${i}`))}
                    </div>
                  ))
                : filteredOptions.map((option, i) => renderOption(option, i))}
            </div>
          </div>
        )}
      </div>

      {confirm_dialog}
    </>
  );
};
