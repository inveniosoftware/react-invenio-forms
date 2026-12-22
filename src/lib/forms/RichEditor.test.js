/*
 * SPDX-FileCopyrightText: 2026 CESNET.
 * SPDX-License-Identifier: MIT
 */

import { act } from "react";
import { createRoot } from "react-dom/client";
import { RichEditor } from "./RichEditor";
import { loadLangPack } from "./hugerte";

jest.mock("./hugerte", () => ({ loadLangPack: jest.fn() }));
jest.mock("@hugerte/hugerte-react", () => ({
  /* eslint-disable react/prop-types */
  Editor: ({ init, value }) => (
    <div
      className="editor"
      data-language={init.language ?? ""}
      data-value={JSON.stringify(value)}
    />
  ),
  /* eslint-enable react/prop-types */
}));

let container;
let root;
// lets the lazy import and loadLangPack promises settle
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));
const editor = () => container.querySelector(".editor");

beforeEach(() => {
  document.documentElement.lang = "";
  container = document.createElement("div");
  root = createRoot(container);
});

afterEach(() => act(() => root.unmount()));

it("shows a loader until HugeRTE is loaded, then the editor in the page language", async () => {
  document.documentElement.lang = "cs";
  let finishLoading;
  loadLangPack.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));

  act(() => root.render(<RichEditor />));
  await settle();
  expect(container.querySelector(".ui.loader")).not.toBeNull();
  expect(editor()).toBeNull();
  expect(loadLangPack).toHaveBeenCalledWith("cs");

  finishLoading("cs");
  await settle();
  expect(container.querySelector(".ui.loader")).toBeNull();
  expect(editor().dataset.language).toBe("cs");
});

it("prefers the locale prop and reloads when it changes", async () => {
  document.documentElement.lang = "en";
  loadLangPack.mockImplementation((locale) =>
    Promise.resolve(locale === "sv" ? "sv_SE" : locale)
  );

  act(() => root.render(<RichEditor locale="sv" />));
  await settle();
  expect(loadLangPack).toHaveBeenLastCalledWith("sv");
  expect(editor().dataset.language).toBe("sv_SE");

  act(() => root.render(<RichEditor locale="de" />));
  await settle();
  expect(loadLangPack).toHaveBeenLastCalledWith("de");
  expect(editor().dataset.language).toBe("de");
});

it("passes a string inputValue to the editor, but never a function", async () => {
  loadLangPack.mockResolvedValue(undefined);

  act(() => root.render(<RichEditor inputValue="<p>text</p>" />));
  await settle();
  expect(editor().dataset.value).toBe('"<p>text</p>"');

  act(() => root.render(<RichEditor inputValue={() => "<p>text</p>"} />));
  await settle();
  expect(editor().dataset.value).toBe("null");
});

it("shows an error when HugeRTE cannot be loaded", async () => {
  const error = new Error("chunk failed");
  loadLangPack.mockRejectedValue(error);
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

  act(() => root.render(<RichEditor />));
  await settle();
  expect(editor()).toBeNull();
  expect(container.querySelector(".ui.loader")).toBeNull();
  expect(container.textContent).toContain("The editor could not be loaded.");
  expect(consoleError).toHaveBeenCalledWith(
    "Failed to load the rich text editor",
    error
  );
  consoleError.mockRestore();
});
