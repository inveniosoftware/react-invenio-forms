// jsdom has no matchMedia, which HugeRTE calls on import.
window.matchMedia = () => ({
  matches: false,
  addListener: () => {},
  removeListener: () => {},
});
const { loadLanguage } = require("./hugerte");

it("loads the language pack for an Invenio locale", async () => {
  expect(await loadLanguage("cs")).toBe("cs");
  expect(await loadLanguage("sv")).toBe("sv_SE");
  expect(await loadLanguage("zh")).toBe("zh-Hans");
  window.hugerte.util.I18n.setCode("cs");
  expect(window.hugerte.util.I18n.translate("Bold")).toBe("Tučné");
});

it("falls back to English when there is no pack", async () => {
  expect(await loadLanguage("en")).toBeUndefined();
  expect(await loadLanguage("")).toBeUndefined();
  expect(await loadLanguage(undefined)).toBeUndefined();
});
