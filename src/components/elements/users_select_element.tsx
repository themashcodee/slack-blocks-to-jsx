import { useEffect, useRef, useState } from "react";
import type { UsersSelectElement as UsersSelectElementType } from "../../types";
import { useGlobalData } from "../../store";
import { isEventInside, preventEnterSubmit } from "../../utils";
import { TextObject } from "../composition_objects/text_object";

type TextObjectProps = {
  data: UsersSelectElementType;
};

export const UsersSelectElement = (props: TextObjectProps) => {
  const {
    action_id,
    focus_on_load,
    placeholder,
    type,
    confirm,
    initial_user,
    people = [],
  } = props.data;
  const [visible, setVisible] = useState(focus_on_load || false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const { urlTransform } = useGlobalData();
  const root_ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Containment, not the shared fixed ids: those matched every users_select on the page, and an
    // option's own text (two levels below the popup) closed it before the click could select.
    const handleClickOutside = (e: MouseEvent) => {
      if (!isEventInside(e, root_ref.current)) setVisible(false);
    };

    const doc = root_ref.current?.ownerDocument ?? document;
    doc.addEventListener("mousedown", handleClickOutside);

    return () => {
      doc.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const filteredOptions = people.filter((person) => {
    const search_query = search.toLowerCase().trim();
    if (!search_query) return true;
    const name = person.name.toLowerCase();
    return name.includes(search_query);
  }, []);

  return (
    <div
      ref={root_ref}
      id={action_id}
      className="py-1 px-2 h-7 min-h-[28px] relative flex items-center justify-between rounded text-small w-[190px] border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary slack_blocks_to_jsx__users_select_element"
      tabIndex={0}
    >
      {visible && (
        <div
          className="absolute top-[24px] -left-3 bg-white-secondary dark:bg-dark-bg-secondary border border-gray-primary dark:border-dark-border rounded-[6px] shadow-custom_shadow-1 w-[322px] max-w-[322px] max-h-[240px] overflow-auto py-3 z-20"
          id="static_select_popup"
        >
          <div className="flex flex-col">
            {filteredOptions.map((option, i) => {
              const image = urlTransform(option.image, "image");
              return (
                <button
                  key={i}
                  className="h-7 px-6 flex group items-center gap-2 select-none cursor-pointer hover:bg-blue-primary hover:text-white-primary dark:hover:bg-dark-link"
                  tabIndex={0}
                  type="button"
                  onClick={() => {
                    setVisible(false);
                    setSelected(option.id);
                  }}
                >
                  {image && (
                    <img
                      src={image}
                      alt={option.name}
                      className="w-5 h-5 rounded-md overflow-hidden"
                    />
                  )}
                  {!image && (
                    <div className="w-5 h-5 rounded-md overflow-hidden bg-gray-300 dark:bg-dark-text-high text-black-primary dark:text-dark-text-primary font-semibold flex items-center justify-center">
                      <span>{option.name[0] || ""}</span>
                    </div>
                  )}

                  <TextObject
                    data={{
                      type: "mrkdwn",
                      text: `*${option.name}*`,
                    }}
                  />

                  <div className="relative">
                    {option.online && (
                      <div className="bg-green-secondary w-[9px] h-[9px] rounded-full shrink-0"></div>
                    )}

                    {!option.online && (
                      <div className="w-[9px] h-[9px] rounded-full border-[1.5px] shrink-0 border-black-secondary group-hover:border-white-primary"></div>
                    )}

                    {option.sleeping && (
                      <div className="absolute -top-[5px] -right-[5px] h-[10px] w-[10px] rounded-full bg-white-secondary flex justify-center z-[10] text-[8px] leading-[8px] font-semibold group-hover:bg-blue-primary">
                        z
                      </div>
                    )}
                  </div>

                  <div className="text-black-primary dark:text-dark-text-primary group-hover:text-white-primary">
                    {option.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <input
        type="text"
        value={search}
        onClick={() => setVisible(true)}
        onChange={(e) => setSearch(e.currentTarget.value)}
        className="w-full py-1 pr-7 focus:outline-none dark:bg-dark-bg-secondary dark:text-dark-text-primary"
        tabIndex={-1}
        onKeyDown={preventEnterSubmit}
        aria-label="Select an item"
      />

      {!search && (
        <div className="absolute w-full h-full pointer-events-none flex items-center text-black-primary.3 dark:text-dark-text-secondary">
          <TextObject
            data={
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
        onClick={() => {
          setVisible((prev) => !prev);
        }}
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
    </div>
  );
};
