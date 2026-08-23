import { useState } from "react";

import HeroStageComp from "./HeroStageComp";
import { useLocaleNum, useTran } from "./lang/langHelpers";

/*
 * The console navigates by tabs along `#app-header`; the site has nowhere to
 * put a tab strip, so the landing page uses the app's other navigation
 * surface -- the card -- one per destination. The old page was a stack of
 * bare `<h2><a>`s with no shared shape.
 *
 * `GoBackHomeComp` used to live here; the header carries the Home link now.
 */

/*
 * A meta entry either is language or it is not, and that decides whether it
 * goes through `tran`. "Windows" and `editor-km.openworship.app` are names --
 * translating them would be wrong in every locale -- while "Images" is a word
 * this site already translates. Same reasoning as `flag` below: what is not
 * language stays out of the dictionary.
 */
type MetaType = { text: string; isTranslatable?: boolean };

type DestinationType = {
  href: string;
  icon: string;
  title: string;
  description: string;
  /** What is actually behind this door. Rendered as a `·`-joined line. */
  meta: MetaType[];
  /*
   * Kept OUT of `title`: the emoji is not language, and baking it into the
   * translatable string would make the dictionary key carry a glyph a
   * translator has no reason to touch (and could easily drop).
   */
  flag?: string;
  isExternal?: boolean;
  /*
   * The door most visitors came through. It carries no badge and no second
   * colour -- it is given the whole row instead, because width is the only
   * signal it needs. See `.app-tile-wide`.
   */
  isPrimary?: boolean;
};

/*
 * What this site is for: get the app, get media for a service, get help. Three
 * cards, always open.
 */
const primaryDestinations: DestinationType[] = [
  {
    href: "/download",
    icon: "bi-box-arrow-in-down",
    title: "Download",
    description:
      "Installers and portable builds for Windows, Mac and Linux, with the" +
      " one matching this machine picked out first.",
    meta: [{ text: "Windows" }, { text: "Mac" }, { text: "Linux" }],
    isPrimary: true,
  },
  {
    href: "/shared",
    icon: "bi-folder",
    title: "Shared",
    description:
      "Public-domain backgrounds, videos and audio you can use in a service" +
      " without asking anyone.",
    /* The three sections `SharedComp` actually renders. */
    meta: [
      { text: "Images", isTranslatable: true },
      { text: "Videos", isTranslatable: true },
      { text: "Audio", isTranslatable: true },
    ],
  },
  {
    href: "/help",
    icon: "bi-question-circle",
    title: "Help",
    description: "Get in touch if something does not work the way it should.",
    /* The two ways `HelpComp` offers to reach a human. */
    meta: [{ text: "info@openworship.app" }, { text: "GitHub" }],
  },
];

/*
 * Separate beta tools on their own domains. They were sitting between Shared
 * and Help as equals, which put three side projects in the way of the three
 * things a visitor actually came for -- and buried Help at the bottom of the
 * grid. Folded away instead, on the same disclosure the download page uses for
 * its other builds.
 *
 * Their meta line is the hostname rather than their contents, because the
 * useful fact about a door that leaves the site is where it lands.
 */
const otherDestinations: DestinationType[] = [
  {
    href: "https://editor-km.openworship.app",
    icon: "bi-spellcheck",
    title: "Khmer Editor",
    flag: "\u{1F1F0}\u{1F1ED}",
    description: "Beta. Type and correct Khmer text for slides.",
    meta: [{ text: "editor-km.openworship.app" }],
    isExternal: true,
  },
  {
    href: "https://lyric-km.openworship.app",
    icon: "bi-file-earmark-music",
    title: "Open Lyric - Khmer",
    flag: "\u{1F1F0}\u{1F1ED}",
    description: "Beta. Write and lay out song lyrics for presenting.",
    meta: [{ text: "lyric-km.openworship.app" }],
    isExternal: true,
  },
  {
    href: "https://biblenote-km.openworship.app",
    icon: "bi-journal-plus",
    title: "Khmer BibleNote",
    flag: "\u{1F1F0}\u{1F1ED}",
    description: "Beta. Keep notes against the text as you study.",
    meta: [{ text: "biblenote-km.openworship.app" }],
    isExternal: true,
  },
];

function DestinationMetaComp({ meta }: { meta: MetaType[] }) {
  const tran = useTran();
  return (
    <p className="app-tile-meta mb-0">
      {meta.map((entry, index) => {
        return (
          <span key={entry.text}>
            {index > 0 ? (
              <span className="app-tile-meta-sep" aria-hidden="true">
                &middot;
              </span>
            ) : null}
            {entry.isTranslatable ? tran(entry.text) : entry.text}
          </span>
        );
      })}
    </p>
  );
}

/*
 * The column span is the caller's to choose, not the card's: how wide a
 * destination sits is a fact about the group it is in -- three peers behind a
 * disclosure want thirds, two doors on the front page want halves -- and the
 * card cannot see the group.
 */
function DestinationCardComp({
  destination,
  columnClassName,
}: {
  destination: DestinationType;
  columnClassName: string;
}) {
  const tran = useTran();
  const { href, icon, title, description, meta, flag, isExternal, isPrimary } =
    destination;
  return (
    <div className={columnClassName}>
      <a
        href={href}
        className={"app-tile card h-100" + (isPrimary ? " app-tile-wide" : "")}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        <div className="card-body p-3">
          <span className="app-tile-mark">
            <i className={`bi ${icon}`} />
          </span>
          <div className="app-tile-text">
            <div className="app-tile-heading d-flex align-items-center gap-2">
              <h2 className="app-tile-title">
                {tran(title)}
                {flag ? <span className="ms-1">{flag}</span> : null}
              </h2>
              {isExternal ? (
                <i className="bi bi-box-arrow-up-right small text-muted" />
              ) : null}
            </div>
            <p className="app-tile-description mb-0">{tran(description)}</p>
            <DestinationMetaComp meta={meta} />
          </div>
          {isPrimary ? (
            <i className="bi bi-arrow-right app-tile-arrow" aria-hidden="true" />
          ) : null}
        </div>
      </a>
    </div>
  );
}

/*
 * Same disclosure as `OtherDownloadsComp` on the download page -- chevron,
 * label, count -- deliberately, so the two collapsed sections on this site
 * behave and read as one control rather than two inventions.
 */
function OtherDestinationsComp() {
  const tran = useTran();
  const localeNum = useLocaleNum();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <hr className="my-4" />
      <button
        type="button"
        className="btn btn-app-accent-outline w-100 d-flex align-items-center gap-2"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        <i className={"bi bi-chevron-" + (isOpen ? "down" : "right")} />
        <i className="bi bi-grid" />
        <span className="app-page-title mb-0">{tran("Others")}</span>
        <span className="badge text-bg-secondary app-data ms-auto">
          {localeNum(otherDestinations.length)}
        </span>
      </button>
      {isOpen ? (
        <div className="row g-3 mt-0">
          {otherDestinations.map((destination) => {
            return (
              <DestinationCardComp
                key={destination.href}
                destination={destination}
                columnClassName="col-12 col-md-6 col-lg-4"
              />
            );
          })}
        </div>
      ) : (
        <div className="text-muted small mt-2">
          {tran("Separate beta tools, each on its own site.")}
        </div>
      )}
    </>
  );
}

export default function HomeComp() {
  const tran = useTran();
  return (
    <div>
      {/*
       * No card around this, and no `bi-projector-fill` on the heading. The
       * stage above it is a projector's output at full size, next to the
       * window driving it; an icon of a projector beside the title is the same
       * idea said twice and smaller.
       */}
      <div className="app-hero">
        <HeroStageComp />
        <h1 className="app-hero-title">Open Worship app</h1>
        <p className="app-hero-lede mb-0">
          {tran(
            "Free and open-source presentation software for worship" +
              " services — slides, lyrics, Bible text and backgrounds" +
              " on the screen the congregation sees, plus a Bible reader" +
              " for studying passages side by side. This site is the beta" +
              " testing home page.",
          )}
        </p>
      </div>
      <div className="row g-3">
        {primaryDestinations.map((destination) => {
          return (
            <DestinationCardComp
              key={destination.href}
              destination={destination}
              columnClassName={
                destination.isPrimary ? "col-12" : "col-12 col-md-6"
              }
            />
          );
        })}
      </div>
      <OtherDestinationsComp />
    </div>
  );
}
