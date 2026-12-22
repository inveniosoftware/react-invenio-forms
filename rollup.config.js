/*
 * SPDX-FileCopyrightText: 2020 CERN.
 * SPDX-FileCopyrightText: 2020 Northwestern University.
 * SPDX-License-Identifier: MIT
 */

import babel from "@rollup/plugin-babel";
import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import localResolve from "rollup-plugin-local-resolve";
import peerDepsExternal from "rollup-plugin-peer-deps-external";
import postcss from "rollup-plugin-postcss";

export default {
  input: "src/lib/index.js",
  output: [
    {
      dir: "dist/cjs",
      entryFileNames: "index.js",
      format: "cjs",
      sourcemap: true,
      exports: "named",
      strict: false,
    },
    {
      dir: "dist/esm",
      entryFileNames: "index.js",
      format: "esm",
      exports: "named",
      sourcemap: true,
    },
  ],
  plugins: [
    // Keep `import()` native in the CJS build too (rollup 2 rewrites it to `require`), so the
    // consuming bundler splits HugeRTE and each language pack into chunks loaded on demand.
    {
      name: "keep-dynamic-import",
      renderDynamicImport: () => ({ left: "import(", right: ")" }),
    },
    // HugeRTE docs: use the TinyMCE 6 language packs with `tinymce` replaced by `hugerte`.
    {
      name: "hugerte-langs",
      transform(code, id) {
        if (!id.includes("/tinymce-i18n/langs6/")) return null;
        return {
          code: code.replace(/\btinymce\.addI18n\(/g, "window.hugerte.addI18n("),
          map: null,
        };
      },
    },
    peerDepsExternal(),
    postcss({
      plugins: [],
      minimize: true,
      sourceMap: "inline",
    }),
    localResolve(),
    resolve(),
    babel({
      presets: [
        ["@babel/preset-env", { modules: false }],
        ["@babel/preset-react", { runtime: "automatic" }],
      ],
      plugins: ["@babel/plugin-transform-runtime"],
      babelHelpers: "runtime",
      exclude: "node_modules/**",
    }),
    commonjs(),
  ],
};
