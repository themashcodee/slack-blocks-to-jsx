import { resolve } from "node:path";
import type { Plugin } from "esbuild";
import { defineConfig } from "tsup";
import { trimHtmlEntities } from "./html_entities";

/** Swaps what a server component cannot use (state, context) for the server entry's versions. */
const forServerComponents = (): Plugin => ({
  name: "for-server-components",
  setup(build) {
    build.onResolve({ filter: /^react$/ }, ({ importer }) =>
      importer.endsWith("react_shim.ts")
        ? { path: "react", external: true }
        : { path: resolve("src/server/react_shim.ts") },
    );
    build.onResolve({ filter: /\/useGlobalContext$/ }, () => ({
      path: resolve("src/server/global_data.ts"),
    }));
    build.onResolve({ filter: /\/date_text$/ }, () => ({ path: "./date_text.mjs", external: true }));
  },
});

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["cjs", "esm"],
    dts: true,
    minify: true,
    esbuildPlugins: [trimHtmlEntities()],
  },
  {
    entry: { server: "src/server/index.tsx" },
    format: ["esm"],
    dts: true,
    minify: true,
    esbuildPlugins: [forServerComponents(), trimHtmlEntities()],
  },
  {
    entry: { date_text: "src/utils/markdown_parser/sub_elements/date_text.tsx" },
    format: ["esm"],
    minify: true,
    banner: { js: '"use client";' },
  },
]);
