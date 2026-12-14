// jsdom has no matchMedia, which HugeRTE calls on import.
window.matchMedia = () => ({
  matches: false,
  addListener: () => {},
  removeListener: () => {},
});
const { loadLangPack } = require("./hugerte");

// Jest loads the packs untransformed, so give them the global the rollup transform replaces.
window.tinymce = window.hugerte;

it("loads the language pack for an Invenio locale", async () => {
  expect(await loadLangPack("cs")).toBe("cs");
  expect(await loadLangPack("sv")).toBe("sv_SE");
  expect(await loadLangPack("zh")).toBe("zh-Hans");
  window.hugerte.util.I18n.setCode("cs");
  expect(window.hugerte.util.I18n.translate("Bold")).toBe("Tučné");
});

it("falls back to English when there is no pack", async () => {
  expect(await loadLangPack("en")).toBeUndefined();
  expect(await loadLangPack("")).toBeUndefined();
  expect(await loadLangPack(undefined)).toBeUndefined();
});
