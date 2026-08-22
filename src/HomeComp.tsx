import { useTran } from "./lang/langHelpers";

/*
 * The console navigates by tabs along `#app-header`; the site has nowhere to
 * put a tab strip, so the landing page uses the app's other navigation
 * surface -- the card -- one per destination. The old page was a stack of
 * bare `<h2><a>`s with no shared shape.
 *
 * `GoBackHomeComp` used to live here; the header carries the Home link now.
 */

type DestinationType = {
  href: string;
  icon: string;
  title: string;
  description: string;
  /*
   * Kept OUT of `title`: the emoji is not language, and baking it into the
   * translatable string would make the dictionary key carry a glyph a
   * translator has no reason to touch (and could easily drop).
   */
  flag?: string;
  isExternal?: boolean;
};

const destinations: DestinationType[] = [
  {
    href: "/download",
    icon: "bi-box-arrow-in-down",
    title: "Download",
    description:
      "Installers and portable builds for Windows, Mac and Linux, with the" +
      " one matching this machine picked out first.",
  },
  {
    href: "/shared",
    icon: "bi-folder",
    title: "Shared",
    description:
      "Public-domain backgrounds, videos and audio you can use in a service" +
      " without asking anyone.",
  },
  {
    href: "https://editor-km.openworship.app",
    icon: "bi-spellcheck",
    title: "Khmer Editor",
    flag: "🇰🇭",
    description: "Beta. Type and correct Khmer text for slides.",
    isExternal: true,
  },
  {
    href: "https://lyric-km.openworship.app",
    icon: "bi-file-earmark-music",
    title: "Open Lyric - Khmer",
    flag: "🇰🇭",
    description: "Beta. Write and lay out song lyrics for presenting.",
    isExternal: true,
  },
  {
    href: "https://biblenote-km.openworship.app",
    icon: "bi-journal-plus",
    title: "Khmer BibleNote",
    flag: "🇰🇭",
    description: "Beta. Keep notes against the text as you study.",
    isExternal: true,
  },
  {
    href: "/help",
    icon: "bi-question-circle",
    title: "Help",
    description: "Get in touch if something does not work the way it should.",
  },
];

function DestinationCardComp({ destination }: { destination: DestinationType }) {
  const tran = useTran();
  const { href, icon, title, description, flag, isExternal } = destination;
  return (
    <div className="col-12 col-md-6 col-lg-4">
      <a
        href={href}
        className="app-tile card h-100"
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        <div className="card-body p-3">
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className={`bi ${icon} app-tile-icon`} />
            <h2 className="app-tile-title">
              {tran(title)}
              {flag ? <span className="ms-1">{flag}</span> : null}
            </h2>
            {isExternal ? (
              <i className="bi bi-box-arrow-up-right small text-muted ms-auto" />
            ) : null}
          </div>
          <p className="text-muted mb-0" style={{ fontSize: "var(--app-text-md)" }}>
            {tran(description)}
          </p>
        </div>
      </a>
    </div>
  );
}

export default function HomeComp() {
  const tran = useTran();
  return (
    <div>
      <div className="card mb-3">
        <div className="card-body p-3 p-md-4">
          {/* See the note in `AppComp` on why this is an icon, not the logo. */}
          <h1 className="app-page-title mb-2">
            <i className="bi bi-projector-fill highlight-color" />
            Open Worship app
          </h1>
          <p className="text-muted mb-0">
            {tran(
              "Free and open-source presentation software for worship" +
                " services -- slides, lyrics, Bible text and backgrounds on" +
                " the screen the congregation sees. This site is the beta" +
                " testing home page.",
            )}
          </p>
        </div>
      </div>
      <div className="row g-3">
        {destinations.map((destination) => {
          return (
            <DestinationCardComp
              key={destination.href}
              destination={destination}
            />
          );
        })}
      </div>
    </div>
  );
}
