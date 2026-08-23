import type { LanguageDataType } from "../../langHelpers";

import battambangRegular from "./fonts/Battambang-Regular.ttf";
import battambangBold from "./fonts/Battambang-Bold.ttf";

/*
 * Khmer (ភាសាខ្មែរ).
 *
 * Terms that also exist in the desktop app were copied from its
 * `src/lang/data/km/index.ts` verbatim rather than retranslated -- "Download"
 * is ទាញយក in both, so someone moving between the site and the app is not
 * relearning vocabulary. Everything else is new here, and is marked in the
 * review note at the bottom of this file.
 */

const numMap = {
  "០": "0",
  "១": "1",
  "២": "2",
  "៣": "3",
  "៤": "4",
  "៥": "5",
  "៦": "6",
  "៧": "7",
  "៨": "8",
  "៩": "9",
};
const numList = Object.keys(numMap);

/*
 * Keys are the English source strings exactly as they appear in the JSX.
 * `sanitizeTranKey` lowercases and trims both sides, so casing here does not
 * matter -- but two keys that differ ONLY by case would collide, which the
 * duplicate check below turns into a build-time error rather than a silently
 * dropped translation.
 */
const dictionary = {
  // -- Shared with the desktop app (do not diverge) --------------------------
  Download: "ទាញយក",
  Help: "ជំនួយ",
  Theme: "ស្បែក",
  Light: "ភ្លឺ",
  Dark: "ងងឹត",
  System: "ប្រព័ន្ធ",
  Language: "ភាសា",
  Copy: "ចម្លង",
  "Copy URL": "ចម្លងតំណ",
  Copied: "បានចម្លង",
  "Copied!": "បានចម្លង!",
  Version: "កំណែ",
  Slides: "ស្លាយ",
  Show: "បង្ហាញ",
  Close: "បិទ",
  Settings: "ការកំណត់",
  Error: "បញ្ហា",
  Name: "ឈ្មោះ",

  // -- Chrome ---------------------------------------------------------------
  Home: "ទំព័រដើម",
  Hide: "លាក់",
  Retry: "ព្យាយាមម្ដងទៀត",
  "Loading...": "កំពុងផ្ទុក...",
  "Fork me on GitHub": "Fork នៅលើ GitHub",
  "Privacy Policy": "គោលការណ៍ឯកជនភាព",
  "AI Vigilant": "ការប្រុងប្រយ័ត្នចំពោះ AI",
  "Translate Vigilant": "ការប្រុងប្រយ័ត្នចំពោះការបកប្រែ",
  "Skip to content": "រំលងទៅមាតិកា",
  "Site navigation": "ការរុករកគេហទំព័រ",
  "On this page": "នៅលើទំព័រនេះ",
  "Page not found": "រកមិនឃើញទំព័រ",
  "There is nothing at this address.": "មិនមានអ្វីនៅអាសយដ្ឋាននេះទេ។",
  "Go to the home page": "ទៅទំព័រដើម",

  // -- Home -----------------------------------------------------------------
  /*
   * The reference on the hero slide. The verse itself is already above, under
   * Chrome -- the footer signs off with it and the hero now shows it, so the
   * two share one entry.
   *
   * NEEDS A NATIVE REVIEW before release: "ទំនុកតម្កើង" is the usual Khmer
   * name for Psalms, and the numerals follow `numList`, but which book naming
   * a Cambodian congregation actually reads on a slide is a call for someone
   * who sits in one. See the note at the bottom of this file.
   *
   * The Bible-reader clause is a first pass too. It reuses
   * "កម្មវិធីអានព្រះគម្ពីរ" and "អត្ថបទច្រើនក្បៀងគ្នា" from the reader's
   * `<title>` just below, so the lede and the drawing say the same thing
   * the same way -- whatever a reviewer changes, change it in both.
   */
  "Free and open-source presentation software for worship services — slides, lyrics, Bible text and backgrounds on the screen the congregation sees, plus a Bible reader for studying passages side by side. This site is the beta testing home page.":
    "កម្មវិធីបញ្ចាំងសម្រាប់កម្មវិធីថ្វាយបង្គំ ដែលឥតគិតថ្លៃ និងជា open source " +
    "— ស្លាយ ទំនុកតម្កើង អត្ថបទព្រះគម្ពីរ និងផ្ទាំងខាងក្រោយ " +
    "នៅលើអេក្រង់ដែលក្រុមជំនុំមើលឃើញ " +
    "ព្រមទាំងកម្មវិធីអានព្រះគម្ពីរ សម្រាប់សិក្សាអត្ថបទច្រើនក្បៀងគ្នា។ " +
    "គេហទំព័រនេះជាទំព័រដើមសម្រាប់ការសាកល្បង beta។",
  /*
   * The `<title>` of each of the two drawings in the hero -- what a screen
   * reader announces in place of them. The drawings themselves carry no words,
   * which is the whole reason there are only two entries here for the pair.
   */
  "The Open Worship app's presenter window, with the slide that is live on the screen marked.":
    "បង្អួចបញ្ចាំងរបស់ Open Worship app " +
    "ដោយស្លាយដែលកំពុងបង្ហាញលើអេក្រង់ត្រូវបានសម្គាល់។",
  "The Open Worship app's Bible reader, with passages open side by side and a phrase being marked in one of them.":
    "កម្មវិធីអានព្រះគម្ពីររបស់ Open Worship app " +
    "ដែលបើកអត្ថបទច្រើនក្បៀងគ្នា " +
    "ហើយកំពុងគូសសម្គាល់ឃ្លាមួយនៅក្នុងអត្ថបទមួយក្នុងចំណោមនោះ។",
  Shared: "ធនធានចែករំលែក",
  "Installers and portable builds for Windows, Mac and Linux, with the one matching this machine picked out first.":
    "កម្មវិធីដំឡើង និងកំណែចល័តសម្រាប់ Windows, Mac និង Linux " +
    "ដោយកំណែដែលត្រូវនឹងម៉ាស៊ីននេះត្រូវបានជ្រើសរើសជាមុន។",
  "Public-domain backgrounds, videos and audio you can use in a service without asking anyone.":
    "ផ្ទាំងខាងក្រោយ វីដេអូ និងសំឡេងជាសម្បត្តិសាធារណៈ " +
    "ដែលអ្នកអាចប្រើក្នុងកម្មវិធីថ្វាយបង្គំដោយមិនចាំបាច់សុំការអនុញ្ញាត។",
  "Khmer Editor": "កម្មវិធីកែសម្រួលខ្មែរ",
  "Beta. Type and correct Khmer text for slides.":
    "Beta។ វាយ និងកែអក្សរខ្មែរសម្រាប់ស្លាយ។",
  "Open Lyric - Khmer": "Open Lyric - ខ្មែរ",
  "Beta. Write and lay out song lyrics for presenting.":
    "Beta។ សរសេរ និងរៀបចំទំនុកតម្កើងសម្រាប់បញ្ចាំង។",
  "Khmer BibleNote": "កំណត់ត្រាព្រះគម្ពីរខ្មែរ",
  "Beta. Keep notes against the text as you study.":
    "Beta។ កត់ត្រាទុកនៅពេលអ្នកសិក្សាព្រះបន្ទូល។",
  "Get in touch if something does not work the way it should.":
    "សូមទាក់ទងមកយើង បើមានអ្វីមួយដំណើរការមិនត្រឹមត្រូវ។",
  Others: "ផ្សេងៗ",
  "Separate beta tools, each on its own site.":
    "ឧបករណ៍ beta ដាច់ដោយឡែក ដែលនីមួយៗមានគេហទំព័រៀងៗខ្លួន។",

  // -- Download -------------------------------------------------------------
  "Recommend Downloads": "ការទាញយកដែលណែនាំ",
  "Other Downloads": "ការទាញយកផ្សេងទៀត",
  "Builds for other systems and CPU architectures.":
    "កំណែសម្រាប់ប្រព័ន្ធ និងស្ថាបត្យកម្ម CPU ផ្សេងទៀត។",
  "Watch how to install": "មើលរបៀបដំឡើង",
  "Installer here:": "កម្មវិធីដំឡើងនៅទីនេះ៖",
  "Portable zip": "ឯកសារ zip ចល័ត",
  "No install needed": "មិនចាំបាច់ដំឡើង",
  Checksum: "លេខផ្ទៀងផ្ទាត់",
  "Copy the checksum": "ចម្លងលេខផ្ទៀងផ្ទាត់",
  "Commit ID:": "លេខសម្គាល់ commit៖",
  "Loading {name}...": "កំពុងផ្ទុក {name}...",
  "Failed to load {name}.": "ផ្ទុក {name} មិនបានសម្រេច។",
  "Failed to load info.": "ផ្ទុកព័ត៌មានមិនបានសម្រេច។",
  "Failed to load system info.": "ផ្ទុកព័ត៌មានប្រព័ន្ធមិនបានសម្រេច។",
  "Your Version is Outdated": "កំណែរបស់អ្នកហួសសម័យ",
  "Your Version is Up-to-date": "កំណែរបស់អ្នកគឺថ្មីបំផុត",
  "Safari Browser fail to detect Apple CPU architecture, we do not recommend using it for downloads. Please use Chrome, Edge, or Firefox for better experience.":
    "កម្មវិធីរុករក Safari មិនអាចរកឃើញស្ថាបត្យកម្ម CPU របស់ Apple បានទេ " +
    "ដូច្នេះយើងមិនណែនាំឱ្យប្រើវាសម្រាប់ការទាញយកឡើយ។ " +
    "សូមប្រើ Chrome, Edge ឬ Firefox ដើម្បីទទួលបានបទពិសោធន៍ល្អជាង។",
  "Show the macOS instructions": "បង្ហាញការណែនាំសម្រាប់ macOS",
  "Hide the macOS instructions": "លាក់ការណែនាំសម្រាប់ macOS",

  // -- macOS instructions ---------------------------------------------------
  "Before you can run it on macOS": "មុននឹងអ្នកអាចដំណើរការវានៅលើ macOS",
  "Follow every step below to run the downloaded Open Worship app. If you skip one, the app will not run properly.":
    "សូមអនុវត្តតាមគ្រប់ជំហានខាងក្រោម ដើម្បីដំណើរការ Open Worship app " +
    "ដែលបានទាញយក។ បើអ្នករំលងជំហានណាមួយ កម្មវិធីនឹងដំណើរការមិនត្រឹមត្រូវទេ។",
  "Do not skip any steps!": "សូមកុំរំលងជំហានណាមួយ!",
  "Download Open Worship app.": "ទាញយក Open Worship app។",
  "Open the downloaded file and drag the Open Worship app to your Applications folder.":
    "បើកឯកសារដែលបានទាញយក រួចអូស Open Worship app " +
    "ទៅក្នុងថត Applications របស់អ្នក។",
  "In your Applications folder, open the Utilities folder and run the Terminal app.":
    "នៅក្នុងថត Applications សូមបើកថត Utilities រួចដំណើរការកម្មវិធី Terminal។",
  "In the Terminal app, type the following:":
    "នៅក្នុងកម្មវិធី Terminal សូមវាយបញ្ចូលដូចខាងក្រោម៖",
  "If you are on an Apple Silicon Mac (M1/M2/...), you may need to run this command too:":
    "បើអ្នកប្រើ Mac ដែលមាន Apple Silicon (M1/M2/...) " +
    "អ្នកប្រហែលជាត្រូវដំណើរការពាក្យបញ្ជានេះផងដែរ៖",
  "Now Open Worship app should open correctly.":
    "ឥឡូវនេះ Open Worship app គួរតែបើកបានត្រឹមត្រូវហើយ។",
  "Copy the command": "ចម្លងពាក្យបញ្ជា",
  "Open in PDF Viewer": "បើកក្នុងកម្មវិធីមើល PDF",

  // -- Shared ---------------------------------------------------------------
  "All assets on this page are in the public domain and can be used freely.":
    "ធនធានទាំងអស់នៅលើទំព័រនេះជាសម្បត្តិសាធារណៈ ហើយអាចប្រើប្រាស់បានដោយសេរី។",
  Images: "រូបភាព",
  Videos: "វីដេអូ",
  Audio: "សំឡេង",
  "Nothing here yet.": "មិនទាន់មានអ្វីនៅឡើយទេ។",
  "Copy the URL": "ចម្លងតំណ",
  "Download {name}": "ទាញយក {name}",

  // -- Help / vigilant ------------------------------------------------------
  "For assistance, please contact us at": "សម្រាប់ជំនួយ សូមទាក់ទងមកយើងតាម",
  "Found a bug, or want a feature? Open an issue on":
    "ឃើញកំហុស ឬចង់បានមុខងារថ្មី? សូមបើក issue នៅលើ",
  "Installation walkthroughs are on our YouTube channel.":
    "វីដេអូណែនាំពីរបៀបដំឡើងមាននៅលើឆានែល YouTube របស់យើង។",
  "Result of AI is subject to review. Please use caution and verify the content generated by AI tools.":
    "លទ្ធផលពី AI ត្រូវការការត្រួតពិនិត្យ។ " +
    "សូមប្រុងប្រយ័ត្ន និងផ្ទៀងផ្ទាត់ខ្លឹមសារដែលបង្កើតដោយឧបករណ៍ AI។",
  "Google Translate Vigilant": "ការប្រុងប្រយ័ត្នចំពោះ Google Translate",
  "Some text in Open Worship App is translated using Google Translate. Please be aware that machine translations may not always be accurate. Users are encouraged to verify translations for correctness.":
    "អត្ថបទខ្លះនៅក្នុង Open Worship App ត្រូវបានបកប្រែដោយប្រើ Google Translate។ " +
    "សូមជ្រាបថាការបកប្រែដោយម៉ាស៊ីនអាចមិនត្រឹមត្រូវជានិច្ចទេ។ " +
    "អ្នកប្រើប្រាស់គួរផ្ទៀងផ្ទាត់ការបកប្រែឡើងវិញ។",

  // -- Privacy policy -------------------------------------------------------
  // Headings and the notice only. See the note at the bottom of this file for
  // why the body of the policy is deliberately left in English.
  "For Open Worship app and this website.":
    "សម្រាប់ Open Worship app និងគេហទំព័រនេះ។",
  "This page is not yet translated. The English text below is the version that applies.":
    "ទំព័រនេះមិនទាន់បានបកប្រែនៅឡើយទេ។ " +
    "អត្ថបទជាភាសាអង់គ្លេសខាងក្រោមគឺជាកំណែដែលមានអានុភាព។",
};

function sanitizeTranKey(key: string) {
  return key.trim().toLowerCase();
}

/*
 * Two keys differing only by case or padding would sanitize to the same
 * entry, and the later one would silently win. Fail at module load instead --
 * this runs at import time, so a bad dictionary breaks the dev server rather
 * than quietly mistranslating one string in production.
 */
const duplicateKeys = Object.keys(dictionary).filter((key, index, self) => {
  return (
    self.findIndex((other) => {
      return sanitizeTranKey(other) === sanitizeTranKey(key);
    }) !== index
  );
});
if (duplicateKeys.length > 0) {
  throw new Error(
    "Duplicate translation keys found after sanitization: " +
      duplicateKeys.join(", "),
  );
}

const sanitizedDictionary = Object.fromEntries(
  Object.entries(dictionary).map(([key, value]) => {
    return [sanitizeTranKey(key), value];
  }),
);

/*
 * Same family name the desktop app publishes (`app-Battambang`), so a rule
 * copied between the two projects resolves in both.
 *
 * Only Regular and Bold ship. The app carries five weights because its slide
 * editor exposes them; this site uses two, and each face is ~110KB of TTF.
 * Worth doing later: convert to woff2, which typically cuts these by ~60%.
 * It needs a build-time converter, so it is not free, and the faces only
 * download for someone who has actually chosen Khmer.
 */
const fontFamily = "app-Battambang";

const lang: LanguageDataType = {
  locale: "km-KH",
  langCode: "km",
  name: "Khmer",
  nativeName: "ខ្មែរ",
  numList,
  dictionary: sanitizedDictionary,
  checkIsThisLang: (text: string) => {
    // The Khmer block. Same test the app uses.
    return /[ក-៿]/u.test(text);
  },
  fontFamily,
  genCss: () => {
    return `
      @font-face {
        font-family: ${fontFamily};
        src: url(${battambangRegular}) format("truetype");
        font-weight: normal;
        font-display: swap;
      }
      @font-face {
        font-family: ${fontFamily};
        src: url(${battambangBold}) format("truetype");
        font-weight: bold;
        font-display: swap;
      }
    `;
  },
  // Simplified from the app's full Angkor Wat rendering: this shows at ~16px
  // in the picker, where that path data is invisible but still ~4KB.
  flagSVG: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" aria-hidden="true">
    <path fill="#032ea1" d="M0 0h640v480H0z"/>
    <path fill="#e00025" d="M0 120h640v240H0z"/>
    <path fill="#fff" d="M320 150l-34 42h-16v26h-24v62h148v-62h-24v-26h-16zm-86 130h172v20H234zm-16 26h204v22H218z"/>
  </svg>`,
};

export default lang;

/*
 * REVIEW NOTE
 *
 * Terms in the first block are the app's own and are settled. The rest is a
 * first pass and wants a native Khmer speaker's eye before it is treated as
 * final -- this site ships a whole page (`/google-translate-vigilant`)
 * warning readers not to trust unreviewed machine translation, and that
 * warning applies to this file too.
 *
 * The body of the privacy policy is deliberately NOT here. It is a legal
 * document, and a mistranslated one is worse than an untranslated one: a
 * reader would act on text that does not say what the policy says. Its
 * headings are translated so the page still navigates in Khmer, and the page
 * itself states in Khmer that the English text is the version that applies.
 */
