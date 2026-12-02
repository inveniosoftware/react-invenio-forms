/*
 * SPDX-FileCopyrightText: 2026 CESNET.
 * SPDX-License-Identifier: MIT
 */

import { act } from "react";
import { createRoot } from "react-dom/client";
import { RichEditor } from "./RichEditor";
import { loadLanguage } from "./hugerte";

jest.mock("./hugerte", () => ({ loadLanguage: jest.fn() }));
jest.mock("@hugerte/hugerte-react", () => ({
  // eslint-disable-next-line react/prop-types
  Editor: ({ init }) => <div className="editor" data-language={init.language ?? ""} />,
}));

let container;
let root;
// lets the lazy import and loadLanguage promises settle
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
  loadLanguage.mockReturnValue(new Promise((resolve) => (finishLoading = resolve)));

  act(() => root.render(<RichEditor />));
  await settle();
  expect(container.querySelector(".ui.loader")).not.toBeNull();
  expect(editor()).toBeNull();
  expect(loadLanguage).toHaveBeenCalledWith("cs");

  finishLoading("cs");
  await settle();
  expect(container.querySelector(".ui.loader")).toBeNull();
  expect(editor().dataset.language).toBe("cs");
});

it("prefers the locale prop and reloads when it changes", async () => {
  document.documentElement.lang = "en";
  loadLanguage.mockImplementation((locale) =>
    Promise.resolve(locale === "sv" ? "sv_SE" : locale)
  );

  act(() => root.render(<RichEditor locale="sv" />));
  await settle();
  expect(loadLanguage).toHaveBeenLastCalledWith("sv");
  expect(editor().dataset.language).toBe("sv_SE");

  act(() => root.render(<RichEditor locale="de" />));
  await settle();
  expect(loadLanguage).toHaveBeenLastCalledWith("de");
  expect(editor().dataset.language).toBe("de");
});

it("shows an error when HugeRTE cannot be loaded", async () => {
  loadLanguage.mockRejectedValue(new Error("chunk failed"));

  act(() => root.render(<RichEditor />));
  await settle();
  expect(editor()).toBeNull();
  expect(container.querySelector(".ui.loader")).toBeNull();
  expect(container.textContent).toContain("The editor could not be loaded.");
});
