import { defineConfig } from "tsup";
import { trimHtmlEntities } from "./html_entities";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: true,
  minify: true,
  esbuildPlugins: [trimHtmlEntities()],
});
