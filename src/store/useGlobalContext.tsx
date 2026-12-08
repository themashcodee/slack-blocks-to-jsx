import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import {
  OptionObject,
  RichTextSectionUser,
  RichTextSectionChannel,
  RichTextSectionBroadcast,
  RichTextSectionUsergroup,
} from "../types";
// Imported directly rather than through the utils barrel: the barrel pulls in the markdown parser,
// which imports this store, and that would be an import cycle.
import { UrlKind, UrlTransform, safeUrl } from "../utils/safe_url";

type User = {
  id: string;
  name: string;
};

type UserWithStyle = User & { style?: RichTextSectionUser["style"] };

type Channel = {
  id: string;
  name: string;
};

type ChannelWithStyle = Channel & { style?: RichTextSectionChannel["style"] };

type UserGroup = {
  id: string;
  name: string;
};

type UserGroupWithStyle = UserGroup & { style?: RichTextSectionUsergroup["style"] };

type Emoji = {
  name: string;
  /* hyphen-delineated list of Unicode code points */
  unicode?: string;
  /* included only for single-color skintone emojis (not compound emojis) */
  skin_tone?: 1 | 2 | 3 | 4 | 5 | 6;
};

type LinkInput = {
  href: string;
  children: ReactNode;
  className: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
};

/**
 * What an interactive element reports through `hooks.onAction`. Field names follow Slack's
 * `block_actions` payload. `block_id` / `action_id` are whatever the blocks set (Slack would
 * generate missing ones; this library cannot, so they are `undefined` when the payload omits them).
 */
export type BlockAction = {
  type: string;
  block_id: string | undefined;
  action_id: string | undefined;
  /** button `value`, or the current text of a plain_text_input */
  value?: string;
  /** static_select, radio_buttons */
  selected_option?: OptionObject;
  /** multi_static_select, checkboxes: the full selection after the change */
  selected_options?: OptionObject[];
  /** datepicker */
  selected_date?: string;
  /** timepicker */
  selected_time?: string;
  /** datetimepicker, unix seconds */
  selected_date_time?: number;
  /**
   * button / overflow option `url`, after `urlTransform` (omitted when rejected). When `onAction`
   * is set the library reports it instead of opening it.
   */
  url?: string;
};

/**
 * One element's current value, shaped like an entry of Slack's `view.state.values`: unset values
 * are `null` (or `[]` for multi-selects), as Slack sends them.
 */
export type ElementState = {
  type: string;
  value?: string | null;
  selected_option?: OptionObject | null;
  selected_options?: OptionObject[];
  selected_date?: string | null;
  selected_time?: string | null;
  selected_date_time?: number | null;
};

/** Slack's `view.state`: `values[block_id][action_id]`. */
export type ViewState = { values: Record<string, Record<string, ElementState>> };

type ReportState = (block_id: string, action_id: string, state: ElementState | null) => void;

type Hooks = {
  user?: (data: UserWithStyle) => ReactNode;
  channel?: (data: ChannelWithStyle) => ReactNode;
  usergroup?: (data: UserGroupWithStyle) => ReactNode;
  atChannel?: (style?: RichTextSectionBroadcast["style"]) => ReactNode;
  atEveryone?: (style?: RichTextSectionBroadcast["style"]) => ReactNode;
  atHere?: (style?: RichTextSectionBroadcast["style"]) => ReactNode;
  /**
   * The hook to replace emojis with custom components
   * @param data - the emoji object
   * @param parse - fallback function for default emoji parsing
   * @returns the custom emoji component
   */
  emoji?: (data: Emoji, parse: (data: Emoji) => string) => ReactNode;
  date?: (data: {
    timestamp: string;
    format: string;
    link: string | null;
    fallback: string;
  }) => ReactNode;
  /**
   *
   * This hook allows you to replace the anchor (a) tag with your own wrapper. It gets applied to rich_text_section links, links in mrkdown, slack date optional links, and video block title URLs.
   *
   * It is not called for a URL that `urlTransform` rejects — that link renders as an inert `<a>`
   * with no `href` instead, so a hook never receives a `javascript:`-style URL.
   */
  link?: (input: LinkInput) => ReactNode;
  /**
   * Called when the user interacts with a button, static_select, multi_static_select,
   * radio_buttons, checkboxes or plain_text_input. Elements keep their own local state either way.
   *
   * When set, a button with a `url` reports it here and never calls `window.open`.
   */
  onAction?: (action: BlockAction) => void;
};

export type GlobalStore = {
  users: User[];
  channels: Channel[];
  user_groups: UserGroup[];
  hooks: Hooks;
  /**
   * Every `href` / `src` sink passes its URL through this before rendering. It is the consumer's
   * `urlTransform` (or `safeUrl` by default) wrapped to tolerate the missing/empty URLs that
   * optional block fields produce, so components can call it unconditionally.
   */
  urlTransform: (url: string | null | undefined, kind: UrlKind) => string | undefined;
  setUsers: (users: User[]) => void;
  setChannels: (channels: Channel[]) => void;
  setUserGroups: (userGroups: UserGroup[]) => void;
  /** Set by `Modal`: collects element values for `onSubmit`. */
  reportState?: ReportState;
};

const NO_HOOKS: Hooks = {};

const GlobalContext = createContext<GlobalStore | undefined>(undefined);

type GlobalProviderProps = {
  data?:
    | {
        users?: GlobalStore["users"];
        channels?: GlobalStore["channels"];
        user_groups?: GlobalStore["user_groups"];
      }
    | undefined;
  hooks?: GlobalStore["hooks"] | undefined;
  urlTransform?: UrlTransform | undefined;
  reportState?: ReportState;
  children: ReactNode;
};

export const GlobalProvider: React.FC<GlobalProviderProps> = ({
  data,
  hooks: defaultHooks,
  urlTransform: customUrlTransform,
  reportState,
  children,
}) => {
  const [users, setUsers] = useState<User[]>(data?.users || []);
  const [channels, setChannels] = useState<Channel[]>(data?.channels || []);
  const [user_groups, setUserGroups] = useState<UserGroup[]>(data?.user_groups || []);
  // The `hooks` prop is the current configuration: replacing or removing it takes effect on the
  // next render, so a withdrawn onAction is never called again.
  const hooks = defaultHooks ?? NO_HOOKS;

  const transform = customUrlTransform ?? safeUrl;
  const urlTransform: GlobalStore["urlTransform"] = (url, kind) =>
    url ? transform(url, kind) : undefined;

  const value: GlobalStore = {
    users,
    channels,
    user_groups,
    hooks,
    urlTransform,
    setUsers,
    setChannels,
    setUserGroups,
    reportState,
  };

  return <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>;
};

export const useGlobalData = () => {
  const context = useContext(GlobalContext);

  if (context === undefined) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};

/**
 * Publishes an element's current value to the enclosing `Modal` (no-op elsewhere) so `onSubmit`
 * gets Slack's `view.state`. Covers initial values, resets and unmounts without user interaction.
 * Slack generates missing ids; this library cannot, so an element without a `block_id` and an
 * `action_id` is left out.
 *
 * Returns `publish(next)`: call it with the new value before `hooks.onAction`, so a host that
 * submits from inside its handler already sees the change (the effect only runs after render).
 */
export const useElementState = (
  block_id: string | undefined,
  action_id: string | undefined,
  state: ElementState,
) => {
  const { reportState } = useGlobalData();
  const json = JSON.stringify(state);

  // Layout effect: registered before the host's own layout effects and before paint, so even a
  // submit fired right after mount sees initial values. useEffect on the server (no warning).
  // Checked per call, not at import: a test or SSR setup may define `window` after loading us.
  const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
  useIsomorphicLayoutEffect(() => {
    if (!reportState || !block_id || !action_id) return;
    reportState(block_id, action_id, JSON.parse(json));
    return () => reportState(block_id, action_id, null);
  }, [reportState, block_id, action_id, json]);

  return (next: ElementState) => {
    if (reportState && block_id && action_id) reportState(block_id, action_id, next);
  };
};
