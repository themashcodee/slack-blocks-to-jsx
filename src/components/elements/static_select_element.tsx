import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { OptionObject, StaticSelectElement as StaticSelectElementType } from "../../types";
import { useElementState, useGlobalData } from "../../store";
import {
  merge_classes,
  useResettableState,
  useInstanceId,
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

type Row =
  | { kind: "option"; option: OptionObject; grouped: boolean; index: number }
  | { kind: "header"; label: OptionObject["text"] }
  | { kind: "divider" };

// Slack's measurements, in px
const PADDING = 12;
const MAX_MENU = 264;
const OVERLAP = 4;
const VIEWPORT_MARGIN = 12;
const MIN_ROOM_BELOW = 160;
const TYPEAHEAD_RESET_MS = 1000;

const labelOf = (option: OptionObject) => decodeSlackText(option.text.text);

/** Slack matches the start of any word, in any case: "up" finds "Product updates", "ook" nothing. */
const matches = (option: OptionObject, query: string) => {
  const label = labelOf(option).toLowerCase();
  const q = query.trim().toLowerCase();
  if (!q || label.startsWith(q)) return true;
  for (let i = label.indexOf(q, 1); i > 0; i = label.indexOf(q, i + 1))
    if (!/[\p{L}\p{N}]/u.test(label[i - 1]!)) return true;
  return false;
};

const Chevron = ({ className }: { className: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    aria-hidden="true"
    className={className}
  >
    <path
      fill="currentColor"
      d="M13.22 7.47a.75.75 0 1 1 1.06 1.06l-3.75 3.75a.75.75 0 0 1-1.06 0L5.72 8.53a.75.75 0 1 1 1.06-1.06L10 10.69z"
    />
  </svg>
);

/**
 * Slack draws two different controls: a searchable text input, and with `show_search_input: false`
 * a plain button-like box. They share one menu. Focus stays on the control the whole time and the
 * highlighted row is only pointed at (`aria-activedescendant`), as in Slack.
 */
export const StaticSelectElement = (props: TextObjectProps) => {
  const {
    action_id,
    options,
    confirm,
    focus_on_load,
    initial_option,
    option_groups,
    placeholder,
    show_search_input: searchable = true,
  } = props.data;
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(0);
  // After typing, Slack marks the first hit in gray with an "Enter" key until the arrows move.
  const [hint, setHint] = useState(false);
  const [placement, setPlacement] = useState({ above: false, max_height: MAX_MENU });
  const initial_value = initial_option && "value" in initial_option ? initial_option.value : "";
  const [stored, setSelected] = useResettableState(initial_value, initial_value);
  const { hooks } = useGlobalData();
  const id = useInstanceId();
  const root_ref = useRef<HTMLDivElement>(null);
  const input_ref = useRef<HTMLInputElement>(null);
  const button_ref = useRef<HTMLDivElement>(null);
  const list_ref = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const control = () => (searchable ? input_ref.current : button_ref.current);

  // Like any other focus in Slack, this does not open the menu.
  useEffect(() => {
    if (focus_on_load) (input_ref.current ?? button_ref.current)?.focus();
  }, [focus_on_load]);

  // A query typed before the host removed the search field would keep filtering with no way to clear it.
  useEffect(() => {
    if (!searchable) {
      setSearch("");
      setHint(false);
    }
  }, [searchable]);

  useEffect(() => {
    // Containment, not ids: fixed ids collide between several selects.
    const handleClickOutside = (e: MouseEvent) => {
      if (!isEventInside(e, root_ref.current)) setVisible(false);
    };

    // the document the element lives in: a preview rendered into an iframe has its own
    const doc = root_ref.current?.ownerDocument ?? document;
    doc.addEventListener("mousedown", handleClickOutside);

    return () => {
      doc.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const allOptions = useMemo(
    () =>
      option_groups && option_groups.length > 0
        ? option_groups.flatMap((group) => group.options)
        : (options ?? []),
    [options, option_groups],
  );

  // A removed option is dropped for good, so it cannot come back selected if restored later.
  const selected = allOptions.some((o) => o.value === stored) ? stored : "";
  if (selected !== stored) setSelected(selected);

  const { rows, shown } = useMemo(() => {
    const rows: Row[] = [];
    const shown: OptionObject[] = [];
    const add = (option: OptionObject, grouped: boolean) => {
      rows.push({ kind: "option", option, grouped, index: shown.length });
      shown.push(option);
    };
    if (option_groups && option_groups.length > 0) {
      for (const group of option_groups) {
        const hits = group.options.filter((o) => matches(o, search));
        if (!hits.length) continue;
        if (rows.length) rows.push({ kind: "divider" });
        rows.push({ kind: "header", label: group.label });
        hits.forEach((o) => add(o, true));
      }
    } else {
      allOptions.filter((o) => matches(o, search)).forEach((o) => add(o, false));
    }
    return { rows, shown };
  }, [allOptions, option_groups, search]);

  // The host can remove options while the menu is open.
  const current = Math.min(active, shown.length - 1);

  const selected_option = allOptions.find((option) => option.value === selected);
  const publish = useElementState(props.block_id, action_id, {
    type: "static_select",
    selected_option: selected_option ? knownOption(selected_option) : null,
  });

  const placeholder_text = decodeSlackText(placeholder?.text ?? "").trim() || "Pick an option";
  // A blank label (Slack surveys use " ") is no accessible name; fall back to the placeholder.
  const name = props.label?.trim() || placeholder_text;

  const open = (index?: number) => {
    const rect = root_ref.current?.getBoundingClientRect();
    const viewport = root_ref.current?.ownerDocument.defaultView?.innerHeight ?? 0;
    if (rect && viewport) {
      const below = viewport - VIEWPORT_MARGIN - (rect.bottom - OVERLAP);
      const above = rect.top + OVERLAP - VIEWPORT_MARGIN;
      const height = Math.min(
        MAX_MENU,
        2 * PADDING + rows.reduce((sum, row) => sum + (row.kind === "divider" ? 16 : 28), 0),
      );
      const flip = below < Math.min(height, MIN_ROOM_BELOW) && above > below;
      setPlacement({
        above: flip,
        max_height: Math.max(80, Math.min(MAX_MENU, flip ? above : below)),
      });
    }
    // The plain list starts on the chosen option; the searchable one always starts at the top.
    const chosen = searchable ? 0 : shown.findIndex((o) => o.value === selected);
    setActive(index ?? Math.max(0, chosen));
    setHint(search !== "");
    setVisible(true);
  };

  const close = () => setVisible(false);

  // Keep the highlighted row in view, with the menu's own padding around it.
  useEffect(() => {
    const list = list_ref.current;
    const row = list?.querySelector<HTMLElement>("[data-active]");
    if (!visible || !list || !row) return;
    if (row.offsetTop - PADDING < list.scrollTop) list.scrollTop = row.offsetTop - PADDING;
    else if (row.offsetTop + row.offsetHeight + PADDING > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop + row.offsetHeight + PADDING - list.clientHeight;
  }, [visible, current]);

  // Runs with the current render's options and hooks, also when a confirm is accepted later:
  // an option the host removed meanwhile is dropped, not reported.
  const select = (value: string) => {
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

  const pick = (option: OptionObject | undefined) => {
    if (!option) return;
    close();
    setSearch("");
    ask(option.value);
  };

  /** Jumps to the first label at or after what was typed, or to the last one, as Slack does. */
  const jump = (char: string) => {
    if (!shown.length) return;
    const now = Date.now();
    const fresh = !visible || now - typed.current.at > TYPEAHEAD_RESET_MS;
    const text = (fresh ? "" : typed.current.text) + char.toLowerCase();
    const labels = shown.map((o) => labelOf(o).toLowerCase());
    let index = labels.findIndex((label) => label.startsWith(text));
    if (index < 0) index = labels.findIndex((label) => label >= text);
    if (index < 0) index = labels.length - 1;
    if (visible) setActive(index);
    else open(index);
    typed.current = { text, at: now };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // an IME uses Enter, Escape and the arrows for its own composition
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;

    if (e.key === "Escape") {
      if (!visible) return;
      // an open menu consumes Escape; once closed, Escape is the host's again
      e.preventDefault();
      e.stopPropagation();
      return close();
    }
    if (e.key === "Tab") {
      // Slack takes the highlighted option along, then lets focus move on
      if (!visible) return;
      if (confirm && shown.length) e.preventDefault();
      if (shown.length) pick(shown[current]);
      else close();
      return;
    }
    if (e.key === "Enter" || (e.key === " " && !searchable)) {
      // never submits a form the host renders the preview in
      e.preventDefault();
      if (visible) pick(shown[current]);
      else open();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!visible) return open();
      if (e.key === "ArrowDown") {
        // the first press only turns the "Enter" hint into the highlight
        if (!hint) setActive(Math.min(current + 1, shown.length - 1));
        setHint(false);
      } else if (current <= 0) setHint(searchable);
      else setActive(current - 1);
      return;
    }
    if (searchable) return;
    if (visible && (e.key === "Home" || e.key === "End")) {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : shown.length - 1);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      jump(e.key);
    }
  };

  const list_id = id && `${id}-listbox`;
  const optionId = (index: number) => (id ? `${id}-option-${index}` : undefined);
  const combobox = {
    role: "combobox" as const,
    "aria-label": name,
    "aria-expanded": visible,
    "aria-controls": visible ? list_id : undefined,
    "aria-activedescendant": visible && shown.length ? optionId(current) : undefined,
    "aria-describedby": selected_option && id ? `${id}-value` : undefined,
    onKeyDown,
  };
  const box =
    "rounded-lg border border-select-border dark:border-select-dark-border bg-select-control dark:bg-select-dark-control text-[13px] leading-[1.25] transition-[border,box-shadow] duration-[80ms] ease-out focus:outline-none focus:border-transparent dark:focus:border-transparent focus:shadow-menu-focus dark:focus:shadow-menu-focus-dark slack_blocks_to_jsx__select_control";
  // While the searchable menu is open the choice makes way for the query and the placeholder.
  const show_value = searchable && selected_option && !visible;

  return (
    <>
      <div
        ref={root_ref}
        id={action_id}
        className={merge_classes([
          "relative h-7 min-h-[28px] shrink-0 text-[13px] leading-[1.25] font-normal whitespace-nowrap text-black-primary dark:text-dark-text-primary slack_blocks_to_jsx__static_select_element",
          // only input blocks pass a label, and Slack stretches the select across them
          props.label === undefined ? "w-[190px]" : "w-full",
        ])}
        // Only a real focus destination closes it; a click elsewhere is the mousedown listener's.
        onBlur={(e) => {
          if (visible && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node))
            close();
        }}
      >
        {searchable ? (
          <>
            <input
              {...combobox}
              ref={input_ref}
              type="text"
              autoComplete="off"
              spellCheck={false}
              aria-autocomplete="list"
              placeholder={show_value ? undefined : placeholder_text}
              value={search}
              onClick={() => !visible && open()}
              onChange={(e) => {
                const value = e.currentTarget.value;
                if (!visible) open();
                setSearch(value);
                setActive(0);
                setHint(true);
                // Emptying the field also drops the choice.
                if (!value) setSelected("");
              }}
              className={merge_classes([
                box,
                "absolute inset-0 w-full h-full py-1 pl-2 pr-7 overflow-hidden text-ellipsis cursor-text placeholder:text-select-placeholder dark:placeholder:text-select-dark-placeholder",
                show_value ? "text-transparent" : "text-select-text dark:text-select-dark-text",
              ])}
            />
            {show_value && (
              <div
                id={id && `${id}-value`}
                className="absolute inset-0 py-1 pl-2 pr-[29px] flex items-center pointer-events-none"
              >
                <span className="block overflow-hidden text-ellipsis">
                  <PlainText data={selected_option.text} />
                </span>
              </div>
            )}
            <div
              id="static_select_dropdown_button"
              className="absolute right-2 inset-y-0 flex items-center w-5 cursor-pointer text-select-text dark:text-select-dark-text"
              // keep focus (and the caret) in the field
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                control()?.focus();
                if (visible) close();
                else open();
              }}
            >
              <Chevron className="block w-5 h-5 shrink-0" />
            </div>
          </>
        ) : (
          <div
            {...combobox}
            ref={button_ref}
            id="static_select_dropdown_button"
            tabIndex={0}
            aria-haspopup="listbox"
            onClick={(e) => {
              e.currentTarget.focus();
              if (visible) close();
              else open();
            }}
            className={merge_classes([
              box,
              "w-full h-full px-2 flex items-center justify-between cursor-pointer select-none",
            ])}
          >
            <div id={id && `${id}-value`} className="block overflow-hidden text-ellipsis">
              {selected_option ? (
                <PlainText data={selected_option.text} />
              ) : (
                <span>
                  --
                  <PlainText
                    data={
                      placeholder?.text.trim()
                        ? placeholder
                        : { type: "plain_text", text: placeholder_text }
                    }
                  />
                  --
                </span>
              )}
            </div>
            <div className="block ml-2 shrink-0 text-select-text dark:text-select-dark-text">
              <Chevron className="block w-[13px] h-[13px] shrink-0" />
            </div>
          </div>
        )}

        {visible && (
          <div
            id="static_select_popup"
            className={merge_classes([
              "absolute -left-3 w-[322px] min-w-[calc(100%+22px)] z-20 rounded overflow-hidden bg-select-menu dark:bg-select-dark-control shadow-menu-panel dark:shadow-menu-panel-dark text-[15px] leading-[1.5] slack_blocks_to_jsx__select_menu",
              placement.above ? "bottom-[24px]" : "top-[24px]",
            ])}
          >
            <div
              ref={list_ref}
              id={list_id}
              role="listbox"
              aria-label={name}
              tabIndex={-1}
              className="relative overflow-y-auto py-3"
              style={{ maxHeight: placement.max_height }}
              // keep focus on the control
              onMouseDown={(e) => e.preventDefault()}
            >
              {rows.map((row, i) => {
                if (row.kind === "divider")
                  return (
                    <div
                      key={i}
                      role="option"
                      aria-hidden="true"
                      aria-selected="false"
                      className="h-4 flex items-center pointer-events-none"
                    >
                      <hr className="w-full h-px my-1 border-t border-select-line dark:border-select-dark-line" />
                    </div>
                  );
                if (row.kind === "header")
                  return (
                    <div
                      key={i}
                      role="option"
                      aria-hidden="true"
                      aria-selected="false"
                      className="h-7 px-6 flex items-center pointer-events-none text-select-muted dark:text-select-dark-muted"
                    >
                      <span className="block w-full overflow-hidden text-ellipsis">
                        <PlainText data={row.label} />
                      </span>
                    </div>
                  );
                const { option, index } = row;
                const is_selected = option.value === selected;
                const is_active = index === current;
                return (
                  <div
                    key={i}
                    id={optionId(index)}
                    role="option"
                    aria-selected={is_selected}
                    aria-setsize={shown.length}
                    aria-posinset={index + 1}
                    data-active={is_active ? (hint ? "hint" : "true") : undefined}
                    tabIndex={-1}
                    // Move, not enter: a list scrolling under a resting pointer must not steal
                    // the highlight from the keyboard.
                    onMouseMove={() => {
                      if (is_active && !hint) return;
                      setActive(index);
                      setHint(false);
                    }}
                    onClick={() => {
                      control()?.focus();
                      pick(option);
                    }}
                    className={merge_classes([
                      "h-7 pr-6 flex items-center cursor-pointer select-none",
                      row.grouped ? "pl-8" : "pl-6",
                      is_active && !hint
                        ? "bg-select-accent dark:bg-select-dark-active text-white-primary"
                        : is_selected
                          ? "text-select-accent dark:text-select-dark-accent"
                          : "text-select-text dark:text-select-dark-text",
                      is_active && hint ? "bg-select-hint dark:bg-select-dark-hint" : "",
                    ])}
                  >
                    {is_selected && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                        className="block w-3.5 h-3.5 -ml-4 mr-0.5 shrink-0"
                      >
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m4.75 11 3.5 3.5 7-8.75"
                        />
                      </svg>
                    )}
                    <span className="block w-full overflow-hidden text-ellipsis">
                      <PlainText data={option.text} />
                    </span>
                    {is_active && hint && (
                      <span
                        aria-hidden="true"
                        className="ml-4 mt-[3px] px-1 h-5 min-w-[20px] shrink-0 flex items-center justify-center rounded text-[13px] leading-none border-b border-select-line dark:border-select-dark-line bg-select-key dark:bg-select-dark-key"
                      >
                        Enter
                      </span>
                    )}
                  </div>
                );
              })}
              {!shown.length && (
                <div
                  role="option"
                  aria-disabled="true"
                  aria-selected="false"
                  className="h-7 px-6 flex items-center text-select-muted dark:text-select-dark-muted"
                >
                  😕 Nothing could be found.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {confirm_dialog}
    </>
  );
};
