import type { Question as QuestionItem, QuestionAnswer, QuestionBlock } from "../../types";
import { useGlobalData } from "../../store";
import {
  decodeSlackText,
  preventEnterSubmit,
  useInstanceId,
  useResettableState,
} from "../../utils";
import { ButtonElement } from "../elements/button_element";
import { RichTextSectionUser } from "./rich_text/rich_text_section_user";

type QuestionProps = {
  data: QuestionBlock;
};

/** What the reader picked for one question. `other` is separate: an app may label an option "Other". */
type Pick = { labels: string[]; other: boolean; other_text: string };

const NO_PICK: Pick = { labels: [], other: false, other_text: "" };

const secondary = "text-black-secondary dark:text-dark-text-secondary";

/** One question's answer as Slack writes it in the submit payload; skipped is an empty string. */
const answerText = ({ options }: QuestionItem, { labels, other, other_text }: Pick) =>
  [
    ...options.map((option) => option.label).filter((label) => labels.includes(label)),
    ...(other && other_text.trim() ? [`Other: ${other_text.trim()}`] : []),
  ].join(", ");

const QuestionHeading = ({ header, question }: { header: string; question: string }) => (
  <>
    <span
      className={`block text-small font-semibold ${secondary} slack_blocks_to_jsx__question_header`}
    >
      {decodeSlackText(header)}
    </span>
    <span className="block font-bold break-words slack_blocks_to_jsx__question_text">
      {decodeSlackText(question)}
    </span>
  </>
);

const QuestionFields = (props: {
  item: QuestionItem;
  pick: Pick;
  onPick: (pick: Pick) => void;
}) => {
  const { item, pick, onPick } = props;
  const { multi_select = false, options } = item;
  // Radio groups are page-wide by name, and two mounted views can render the same block.
  const group_name = useInstanceId();
  const type = multi_select ? "checkbox" : "radio";

  const choose = (label: string, checked: boolean) => {
    if (!multi_select) return onPick({ ...NO_PICK, labels: [label] });
    const others = pick.labels.filter((l) => l !== label);
    onPick({ ...pick, labels: checked ? [...others, label] : others });
  };

  return (
    <fieldset className="min-w-0 slack_blocks_to_jsx__question_item">
      <legend className="p-0">
        <QuestionHeading header={item.header} question={item.question} />
      </legend>

      <div className="mt-1 flex flex-col gap-2">
        {options.map(({ label, description, preview }) => {
          const checked = pick.labels.includes(label);

          return (
            <div key={label} className="slack_blocks_to_jsx__question_option">
              <label className="flex cursor-pointer items-baseline gap-3 select-none">
                <input
                  type={type}
                  name={group_name}
                  checked={checked}
                  onChange={(e) => choose(label, e.target.checked)}
                />
                <span className="min-w-0 break-words">
                  <span className="block">{decodeSlackText(label)}</span>
                  {description && (
                    <span className={`block text-small ${secondary}`}>
                      {decodeSlackText(description)}
                    </span>
                  )}
                </span>
              </label>
              {checked && preview && (
                <pre className="mt-1 ml-6 p-2 rounded border border-black-primary/[0.13] dark:border-dark-code-border bg-gray-secondary dark:bg-dark-code-bg text-small font-mono whitespace-pre-wrap break-words slack_blocks_to_jsx__question_preview">
                  {decodeSlackText(preview)}
                </pre>
              )}
            </div>
          );
        })}

        <div className="flex items-center gap-3 slack_blocks_to_jsx__question_other">
          <label className="flex cursor-pointer items-baseline gap-3 select-none">
            <input
              type={type}
              name={group_name}
              checked={pick.other}
              onChange={(e) =>
                onPick(
                  multi_select ? { ...pick, other: e.target.checked } : { ...NO_PICK, other: true },
                )
              }
            />
            <span>Other</span>
          </label>
          {pick.other && (
            <input
              type="text"
              aria-label="Your answer"
              value={pick.other_text}
              onChange={(e) => onPick({ ...pick, other_text: e.target.value })}
              onKeyDown={preventEnterSubmit}
              className="flex-1 min-w-0 py-1 px-2 h-7 min-h-[28px] text-small rounded border border-black-primary.3 dark:border-dark-border dark:bg-dark-bg-secondary dark:text-dark-text-primary text-black-primary focus:outline-none"
            />
          )}
        </div>
      </div>
    </fieldset>
  );
};

const QuestionForm = ({ data }: QuestionProps) => {
  const { questions, block_id } = data;
  // Keyed by question text, which Slack requires to be unique within the block.
  const [picks, setPicks] = useResettableState<Record<string, Pick>>(
    {},
    JSON.stringify([block_id, questions]),
  );
  const pickOf = (item: QuestionItem) => picks[item.question] ?? NO_PICK;
  const answers = questions.map((item) => [item.question, answerText(item, pickOf(item))] as const);

  return (
    <>
      {questions.map((item) => (
        <QuestionFields
          key={item.question}
          item={item}
          pick={pickOf(item)}
          onPick={(pick) => setPicks({ ...picks, [item.question]: pick })}
        />
      ))}
      <div>
        <ButtonElement
          data={{
            type: "button",
            style: "primary",
            text: { type: "plain_text", text: "Submit" },
            action_id: "ask_user_question_submit",
            value: JSON.stringify(Object.fromEntries(answers)),
          }}
          block_id={block_id}
        />
      </div>
    </>
  );
};

const QuestionSummary = ({ data }: QuestionProps) => {
  const { questions, answers = [], answered_by } = data;
  const answerOf = (item: QuestionItem): QuestionAnswer | undefined =>
    answers.find((answer) => answer.question === item.question);

  return (
    <>
      {questions.map((item) => {
        const answer = answerOf(item)?.answer;

        return (
          <div key={item.question} className="slack_blocks_to_jsx__question_item">
            <QuestionHeading header={item.header} question={item.question} />
            <span
              className={`block break-words ${answer ? "" : secondary} slack_blocks_to_jsx__question_answer`}
            >
              {answer ? decodeSlackText(answer) : "Skipped"}
            </span>
          </div>
        );
      })}
      {answered_by && (
        <span className={`text-small ${secondary} slack_blocks_to_jsx__question_answered_by`}>
          Answered by <RichTextSectionUser type="user" user_id={answered_by} />
        </span>
      )}
    </>
  );
};

export const Question = ({ data }: QuestionProps) => (
  <div
    id={data.block_id}
    className="my-1 p-3 flex flex-col gap-4 rounded-lg border border-black-primary/[0.13] dark:border-dark-border text-black-primary dark:text-dark-text-primary slack_blocks_to_jsx__question"
  >
    {data.submitted ? <QuestionSummary data={data} /> : <QuestionForm data={data} />}
  </div>
);
