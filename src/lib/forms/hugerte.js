/*
 * SPDX-FileCopyrightText: 2026 CESNET.
 * SPDX-License-Identifier: MIT
 */

// Everything HugeRTE needs. RichEditor imports this module lazily, so pages without an editor don't download HugeRTE.

// The HugeRTE global. This must be before other HugeRTE imports.
import "hugerte/hugerte";

// The DOM model
import "hugerte/models/dom";

// The default icons
import "hugerte/icons/default";

// The silver theme
import "hugerte/themes/silver";

// The oxide skin
import "hugerte/skins/ui/oxide/skin.js";

// The content skin provided by oxide
import "hugerte/skins/ui/oxide/content.js";

// The default content CSS
import "hugerte/skins/content/default/content.js";

// The plugins
import "hugerte/plugins/table";
import "hugerte/plugins/autoresize";
import "hugerte/plugins/code";
import "hugerte/plugins/codesample";
import "hugerte/plugins/image";
import "hugerte/plugins/link";
import "hugerte/plugins/lists";
import "hugerte/plugins/wordcount";
import "hugerte/plugins/preview";

// Invenio locale (or <html lang>) -> TinyMCE 6 language pack name, where they differ.
const packNames = {
  bg: "bg_BG",
  fr: "fr_FR",
  hu: "hu_HU",
  ka: "ka_GE",
  ko: "ko_KR",
  no: "nb_NO",
  pt: "pt_BR",
  sv: "sv_SE",
  zh: "zh-Hans", // <html lang> carries only the language, so zh_CN and zh_TW both arrive as "zh"
  zh_CN: "zh-Hans",
  zh_TW: "zh-Hant",
};

// TinyMCE 6 language packs, rewritten for HugeRTE by the rollup config; each one becomes its own lazy chunk.
const packs = {
  "ar": () => import("tinymce-i18n/langs6/ar"),
  "bg_BG": () => import("tinymce-i18n/langs6/bg_BG"),
  "ca": () => import("tinymce-i18n/langs6/ca"),
  "cs": () => import("tinymce-i18n/langs6/cs"),
  "da": () => import("tinymce-i18n/langs6/da"),
  "de": () => import("tinymce-i18n/langs6/de"),
  "el": () => import("tinymce-i18n/langs6/el"),
  "es": () => import("tinymce-i18n/langs6/es"),
  "et": () => import("tinymce-i18n/langs6/et"),
  "fa": () => import("tinymce-i18n/langs6/fa"),
  "fi": () => import("tinymce-i18n/langs6/fi"),
  "fr_FR": () => import("tinymce-i18n/langs6/fr_FR"),
  "hr": () => import("tinymce-i18n/langs6/hr"),
  "hu_HU": () => import("tinymce-i18n/langs6/hu_HU"),
  "it": () => import("tinymce-i18n/langs6/it"),
  "ja": () => import("tinymce-i18n/langs6/ja"),
  "ka_GE": () => import("tinymce-i18n/langs6/ka_GE"),
  "ko_KR": () => import("tinymce-i18n/langs6/ko_KR"),
  "lt": () => import("tinymce-i18n/langs6/lt"),
  "nb_NO": () => import("tinymce-i18n/langs6/nb_NO"),
  "pl": () => import("tinymce-i18n/langs6/pl"),
  "pt_BR": () => import("tinymce-i18n/langs6/pt_BR"),
  "ro": () => import("tinymce-i18n/langs6/ro"),
  "ru": () => import("tinymce-i18n/langs6/ru"),
  "sk": () => import("tinymce-i18n/langs6/sk"),
  "sv_SE": () => import("tinymce-i18n/langs6/sv_SE"),
  "tr": () => import("tinymce-i18n/langs6/tr"),
  "uk": () => import("tinymce-i18n/langs6/uk"),
  "zh-Hans": () => import("tinymce-i18n/langs6/zh-Hans"),
  "zh-Hant": () => import("tinymce-i18n/langs6/zh-Hant"),
};

/**
 * Loads the language pack for `locale`.
 * @returns {Promise<string|undefined>} the HugeRTE `language` to use; undefined means English.
 */
export const loadLangPack = (locale) => {
  const name = packNames[locale] || locale;
  if (!packs[name]) return Promise.resolve(undefined);
  return packs[name]()
    .then(() => name)
    .catch(() => undefined); // a missing translation must not block the editor
};
