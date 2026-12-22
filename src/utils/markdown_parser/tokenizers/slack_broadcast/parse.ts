import type { INodePoint } from "@yozora/character";
import { calcStringFromNodePoints } from "@yozora/character";
import type { IParseInlineHookCreator } from "@yozora/core-tokenizer";
import { SlackBroadcastType, type INode, type IThis, type IToken, type T } from "./types";

export const parse: IParseInlineHookCreator<T, IToken, INode, IThis> = function (api) {
  return {
    parse: (tokens) =>
      tokens.map((token) => {
        const nodePoints: ReadonlyArray<INodePoint> = api.getNodePoints();
        const target = calcStringFromNodePoints(nodePoints, token.startIndex, token.endIndex);
        const value = target.replace(/[^a-z]/g, "");
        const node: INode = api.shouldReservePosition
          ? { type: SlackBroadcastType, position: api.calcPosition(token), value }
          : { type: SlackBroadcastType, value };
        return node;
      }),
  };
};
