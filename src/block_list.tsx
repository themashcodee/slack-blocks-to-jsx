import { useEffect, useState } from "react";
import { BlockWrapper } from "./block_wrapper";
import { getBlockComponent } from "./components";
import { Block } from "./types";

type Props = {
  blocks: Block[];
};

/**
 * The block column shared by `Message` and `Modal`. Blocks are keyed by `block_id` (position
 * when absent) so element state follows its block when blocks are inserted or removed above it.
 */
export const BlockList = (props: Props) => {
  return (
    <div className="slack_blocks_to_jsx--blocks">
      {props.blocks.map((block, i) => {
        const element = getBlockComponent(block);
        if (!element) return null;

        // prefixed so a block_id such as "2" cannot collide with a positional key
        return (
          <BlockWrapper key={block.block_id ? `id:${block.block_id}` : i}>{element}</BlockWrapper>
        );
      })}
    </div>
  );
};

/** `theme` when given, otherwise the system preference (tracked live). */
export const useActiveTheme = (theme: "light" | "dark" | undefined) => {
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);

  useEffect(() => {
    if (theme === undefined) {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      setSystemPrefersDark(mediaQuery.matches);

      const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
      mediaQuery.addEventListener("change", handler);

      return () => mediaQuery.removeEventListener("change", handler);
    }
  }, [theme]);

  return theme ?? (systemPrefersDark ? "dark" : "light");
};
