import { ButtonElement as ButtonElementType, CardBlock, CardImage } from "../../types";
import { useGlobalData } from "../../store";
import { ButtonElement } from "../elements/button_element";
import { SlackIcon, TextObject, hasSlackIcon } from "../composition_objects";

type CardProps = {
  data: CardBlock;
  /**
   * When true, renders in "carousel slide" mode: fixed width, flex-shrink 0, smaller type,
   * and no outer vertical margin (the carousel owns layout).
   */
  inCarousel?: boolean;
};

const resolveImageUrl = (img?: CardImage): string | undefined => {
  if (!img) return undefined;
  return img.image_url || img.slack_file?.url;
};

// Slack orders the buttons by style: danger, then unstyled, then primary. With three buttons the
// danger ones move to the left edge.
const layoutActions = (actions: ButtonElementType[]) => {
  const danger = actions.filter(({ style }) => style === "danger");
  const primary = actions.filter(({ style }) => style === "primary");
  const unstyled = actions.filter(({ style }) => style !== "danger" && style !== "primary");
  const rest = [...unstyled, ...primary];

  return actions.length > 2
    ? { left: danger, right: rest }
    : { left: [], right: [...danger, ...rest] };
};

export const Card = (props: CardProps) => {
  const { title, subtitle, body, subtext, hero_image, icon, slack_icon, actions, block_id } =
    props.data;
  const inCarousel = props.inCarousel ?? false;
  const { urlTransform } = useGlobalData();

  const heroUrl = urlTransform(resolveImageUrl(hero_image), "image");
  const iconUrl = urlTransform(resolveImageUrl(icon), "image");
  const showSlackIcon = !iconUrl && slack_icon && hasSlackIcon(slack_icon.name);
  const { left, right } = layoutActions((actions ?? []).slice(0, 5));

  const renderButtons = (buttons: ButtonElementType[]) =>
    buttons.map((button, i) => (
      <ButtonElement key={button.action_id || i} data={button} block_id={block_id} in_card />
    ));

  const card = (
    <div
      id={block_id}
      className={[
        "slack_blocks_to_jsx__card",
        "flex flex-col rounded-xl border border-[rgba(94,93,96,0.13)] dark:border-[rgba(121,124,129,0.3)] bg-white-primary dark:bg-dark-bg-primary text-black-primary dark:text-white-secondary overflow-hidden",
        inCarousel
          ? "slack_blocks_to_jsx__card--in_carousel shrink-0 w-[340px] max-w-full snap-start"
          : "min-w-[180px] max-w-[340px]",
      ].join(" ")}
    >
      <div className="flex flex-1 flex-col gap-3 p-3 slack_blocks_to_jsx__card_body_wrap">
        {heroUrl && (
          <img
            src={heroUrl}
            alt={hero_image?.alt_text || ""}
            className="block w-full aspect-[4/3] rounded object-cover slack_blocks_to_jsx__card_hero"
          />
        )}

        {(title || iconUrl || showSlackIcon) && (
          <div className="flex items-center gap-3 slack_blocks_to_jsx__card_header">
            {iconUrl && (
              <img
                src={iconUrl}
                alt={icon?.alt_text || ""}
                className="w-9 h-9 shrink-0 rounded-lg object-contain bg-black-primary/25 dark:bg-white-secondary/25 slack_blocks_to_jsx__card_icon"
              />
            )}
            {showSlackIcon && (
              <div className="flex w-9 h-9 shrink-0 items-center justify-center slack_blocks_to_jsx__card_icon">
                <SlackIcon data={slack_icon} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              {title && (
                <div className="line-clamp-1 text-[15px] leading-[22.5px] font-bold [&>div]:!text-inherit slack_blocks_to_jsx__card_title">
                  <TextObject data={title} />
                </div>
              )}
              {subtitle && (
                <div className="line-clamp-1 text-[13px] leading-[16.25px] text-[rgb(94,93,96)] dark:text-[rgb(154,155,158)] [&>div]:!text-inherit slack_blocks_to_jsx__card_subtitle">
                  <TextObject data={subtitle} />
                </div>
              )}
            </div>
          </div>
        )}

        {body && (
          <div className="text-[15px] leading-[22.5px] [&>div]:!text-inherit slack_blocks_to_jsx__card_body">
            <TextObject data={body} />
          </div>
        )}

        {subtext && (
          <div className="text-[13px] leading-[16.25px] text-black-primary/70 dark:text-[rgba(232,232,232,0.7)] [&>div]:!text-inherit slack_blocks_to_jsx__card_subtext">
            <TextObject data={subtext} />
          </div>
        )}

        {left.length + right.length > 0 && (
          <div className="mt-auto flex justify-end gap-2 slack_blocks_to_jsx__card_actions">
            {left.length > 0 && (
              <div className="flex min-w-[26px] flex-1 gap-2 slack_blocks_to_jsx__card_actions_left">
                {renderButtons(left)}
              </div>
            )}
            {right.length > 0 && (
              <div className="flex min-w-0 gap-2 slack_blocks_to_jsx__card_actions_right">
                {renderButtons(right)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // Slack's margins around a block and its card do not collapse: 20px between two cards.
  return inCarousel ? card : <div className="my-1 py-2">{card}</div>;
};
