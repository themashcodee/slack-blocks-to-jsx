import type { INodePoint } from "@yozora/character";
import { calcStringFromNodePoints } from "@yozora/character";
import type { IParseInlineHookCreator } from "@yozora/core-tokenizer";
import { SlackEmojiType, type INode, type IThis, type IToken, type T } from "./types";

export const parse: IParseInlineHookCreator<T, IToken, INode, IThis> = function (api) {
  return {
    parse: (tokens) =>
      tokens.map((token) => {
        const nodePoints: ReadonlyArray<INodePoint> = api.getNodePoints();
        // match only yields `:name:`, so drop the colons
        const value = calcStringFromNodePoints(
          nodePoints,
          token.startIndex + 1,
          token.endIndex - 1,
        );
        const node: INode = api.shouldReservePosition
          ? { type: SlackEmojiType, position: api.calcPosition(token), value }
          : { type: SlackEmojiType, value };
        return node;
      }),
  };
};
