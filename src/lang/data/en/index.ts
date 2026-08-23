import type { LanguageDataType } from "../../langHelpers";

/*
 * English is the source language: every `tran('...')` call already holds the
 * English string, so `tran` short-circuits on `DEFAULT_LOCALE` and never looks
 * anything up here. The module exists anyway so that "a language" is one shape
 * everywhere -- the picker, `getAllLangsAsync` and the font loader all read
 * `LanguageDataType` and none of them needs an English special case.
 *
 * That also means the dictionary below is intentionally empty. Filling it in
 * would have no effect; change the JSX instead.
 */
const lang: LanguageDataType = {
  locale: "en-US",
  langCode: "en",
  name: "English",
  nativeName: "English",
  numList: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
  dictionary: {},
  checkIsThisLang: (text: string) => {
    return /[a-zA-Z]/.test(text);
  },
  flagSVG: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" aria-hidden="true">
    <path fill="#bd3d44" d="M0 0h640v480H0"/>
    <path stroke="#fff" stroke-width="37" d="M0 55.3h640M0 129h640M0 203h640M0 277h640M0 351h640M0 425h640"/>
    <path fill="#192f5d" d="M0 0h364.8v258.5H0"/>
  </svg>`,
};

export default lang;
