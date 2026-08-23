import { useEffect, useState, type ReactNode } from "react";
import { rootUrl, useAppStateAsync } from "./helpers";
import { useLocaleNum, useTran } from "./lang/langHelpers";

const url = `${rootUrl}/shared`;

function CopyToClipboardComp({ text }: { text: string }) {
  const tran = useTran();
  /*
   * Was a `createRef` + `querySelector("span")` that reached into its own DOM
   * to swap the label text -- and `createRef` in a function component hands
   * back a fresh, empty ref every render, so it was one re-render away from
   * silently doing nothing. State says the same thing and survives a render.
   */
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const timeoutId = setTimeout(() => {
      setIsCopied(false);
    }, 2000);
    return () => {
      clearTimeout(timeoutId);
    };
  }, [isCopied]);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(
      () => {
        setIsCopied(true);
      },
      (error) => {
        console.error("Failed to copy: ", error);
        alert("Failed to copy to clipboard.");
      },
    );
  };
  return (
    <button
      type="button"
      className="btn btn-sm btn-app-accent-outline"
      onClick={handleCopy}
      title={tran("Copy the URL")}
    >
      <span className="d-none d-md-inline">
        {isCopied ? tran("Copied!") : tran("Copy URL")}
      </span>
      <i className={"bi ms-1 bi-" + (isCopied ? "clipboard-check" : "copy")} />
    </button>
  );
}

/*
 * Was a bare "view/download &#8599;" text link -- the only download on the
 * site that did not look like one. Every download affordance now carries
 * `bi-download`, so the action is recognisable before the label is read.
 */
function ExternalViewComp({ filePath }: { filePath: string }) {
  const tran = useTran();
  return (
    <div className="d-flex align-items-center gap-2">
      <a
        href={`${url}/${filePath}`}
        download
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-sm btn-app-accent"
        title={tran("Download {name}", {
          name: filePath.split("/").pop() ?? "",
        })}
      >
        <i className="bi bi-download me-1" />
        {tran("Download")}
      </a>
      <CopyToClipboardComp text={`${url}/${filePath}`} />
    </div>
  );
}

/*
 * A card header is just a filename, and the slides card has no preview under
 * it at all -- so "Doxology 21&22.pptx" was a string of text with nothing to
 * say what it was. `bi` ships a dedicated glyph per extension, which is the
 * strongest signal available: the PowerPoint mark is recognisable before the
 * name is read.
 *
 * Only the extensions that actually have a `bi-filetype-*` glyph may go in
 * this set -- a missing one renders as an empty box, not as a fallback. The
 * list is checked against
 * `node_modules/bootstrap-icons/font/bootstrap-icons.css`; the media formats
 * bootstrap has no glyph for (webp, webm, ogg, flac, m4a, odp, ...) fall
 * through to the by-kind icons below.
 */
const EXACT_FILETYPE_ICONS = new Set([
  "aac", "bmp", "csv", "doc", "docx", "gif", "heic", "jpg", "key", "m4p",
  "mov", "mp3", "mp4", "pdf", "png", "ppt", "pptx", "psd", "raw", "svg",
  "tiff", "txt", "wav", "xls", "xlsx",
]);

// Spellings bootstrap files under a different name than the one on disk.
const EXTENSION_ALIASES: Record<string, string> = {
  jpeg: "jpg",
  tif: "tiff",
  midi: "mp3",
};

const KIND_ICONS: [string[], string][] = [
  [["webp", "avif", "ico", "jfif"], "bi-file-earmark-image"],
  [["webm", "mkv", "avi", "m4v", "ogv", "wmv"], "bi-file-earmark-play"],
  [["ogg", "oga", "flac", "m4a", "opus", "aiff"], "bi-file-earmark-music"],
  [["odp", "keynote"], "bi-file-earmark-slides"],
  [["zip", "7z", "rar", "gz", "tar"], "bi-file-earmark-zip"],
];

function getFileTypeIcon(filePath: string) {
  const name = filePath.split("/").pop() ?? "";
  const lastDotIndex = name.lastIndexOf(".");
  if (lastDotIndex < 1) {
    return "bi-file-earmark";
  }
  const rawExtension = name.slice(lastDotIndex + 1).toLowerCase();
  const extension = EXTENSION_ALIASES[rawExtension] ?? rawExtension;
  if (EXACT_FILETYPE_ICONS.has(extension)) {
    return `bi-filetype-${extension}`;
  }
  for (const [extensions, icon] of KIND_ICONS) {
    if (extensions.includes(extension)) {
      return icon;
    }
  }
  return "bi-file-earmark";
}

/*
 * The four asset kinds only ever differed by the element in the middle, but
 * shipped as four near-identical components with four copies of the heading.
 * One card, one `children`.
 */
function AssetCardComp({
  filePath,
  children,
}: {
  filePath: string;
  children?: ReactNode;
}) {
  return (
    <div className="col-12 col-md-6 col-xl-4">
      <div className="card h-100">
        <div className="card-header gap-2">
          <i className={`bi ${getFileTypeIcon(filePath)} highlight-color`} />
          <span className="app-ellipsis flex-fill" title={filePath}>
            {filePath.split("/").pop()}
          </span>
        </div>
        {children ? (
          <div className="card-body p-2 app-blank-bg d-flex justify-content-center">
            {children}
          </div>
        ) : null}
        <div className="card-footer p-2">
          <ExternalViewComp filePath={filePath} />
        </div>
      </div>
    </div>
  );
}

const mediaStyle = { maxWidth: "100%", maxHeight: "260px" } as const;

function AssetSectionComp({
  id,
  icon,
  title,
  filePaths,
  renderMedia,
}: {
  id: string;
  icon: string;
  title: string;
  filePaths?: string[];
  renderMedia?: (filePath: string) => ReactNode;
}) {
  const tran = useTran();
  const localeNum = useLocaleNum();
  return (
    <div className="mb-4">
      <h2 className="app-page-title mb-2" id={id}>
        <i className={`bi ${icon} highlight-color`} />
        {tran(title)}
        {/*
         * Counts in the reader's own digits -- `៤`, not `4`. `.app-data`
         * still pins the advance width; Khmer digits are tabular here too.
         */}
        <span className="badge text-bg-secondary app-data ms-1">
          {localeNum(filePaths?.length ?? 0)}
        </span>
      </h2>
      {filePaths?.length ? (
        <div className="row g-3">
          {filePaths.map((filePath) => {
            return (
              <AssetCardComp key={filePath} filePath={filePath}>
                {renderMedia?.(filePath)}
              </AssetCardComp>
            );
          })}
        </div>
      ) : (
        <div className="text-muted small">{tran("Nothing here yet.")}</div>
      )}
    </div>
  );
}

async function getShareInfo() {
  const cacheBuster = new Date().getTime();
  const res = await fetch(`${url}/assets.json?_=${cacheBuster}`);
  try {
    return await res.json();
  } catch (error) {
    console.error("Failed to fetch download info:", error);
  }
  return null;
}

type AssetInfo = {
  images: string[];
  videos: string[];
  audios: string[];
  slides: string[];
};

/*
 * The four sections, in page order, declared once so the jump links at the
 * top and the sections below them cannot disagree about what is on the page.
 */
const SECTIONS: {
  id: string;
  key: keyof AssetInfo;
  icon: string;
  title: string;
  renderMedia?: (filePath: string) => ReactNode;
}[] = [
  {
    id: "images",
    key: "images",
    icon: "bi-image",
    title: "Images",
    renderMedia: (filePath) => {
      return (
        <img
          src={`${url}/${filePath}`}
          style={mediaStyle}
          alt="Shared Asset"
          loading="lazy"
        />
      );
    },
  },
  {
    id: "videos",
    key: "videos",
    icon: "bi-film",
    title: "Videos",
    renderMedia: (filePath) => {
      return <video src={`${url}/${filePath}`} controls style={mediaStyle} />;
    },
  },
  {
    id: "audio",
    key: "audios",
    icon: "bi-music-note-beamed",
    title: "Audio",
    renderMedia: (filePath) => {
      return (
        <audio
          src={`${url}/${filePath}`}
          controls
          style={{ maxWidth: "100%" }}
        />
      );
    },
  },
  { id: "slides", key: "slides", icon: "bi-easel", title: "Slides" },
];

/*
 * The page is four long sections, and someone after a background video had
 * to scroll past every image to find out whether there were any. A row of
 * jump links with the counts says what is here and takes you straight to it;
 * `scroll-margin-top` in `App.css` keeps the landing heading clear of the
 * sticky header.
 */
function SectionJumpLinksComp({ assetInfo }: { assetInfo: AssetInfo }) {
  const tran = useTran();
  const localeNum = useLocaleNum();
  return (
    <nav
      className="d-flex flex-wrap gap-2 mt-3"
      aria-label={tran("On this page")}
    >
      {SECTIONS.map((section) => {
        return (
          <a
            key={section.id}
            href={"#" + section.id}
            className="btn btn-sm btn-app-accent-outline"
          >
            <i className={`bi ${section.icon} me-1`} />
            {tran(section.title)}
            <span className="badge text-bg-secondary app-data ms-2">
              {localeNum(assetInfo[section.key]?.length ?? 0)}
            </span>
          </a>
        );
      })}
    </nav>
  );
}

export default function SharedComp() {
  const tran = useTran();
  const [assetInfo] = useAppStateAsync<AssetInfo>(() => {
    return getShareInfo();
  });
  /*
   * The browser honours `#videos` at load, but at load there is no `#videos`
   * yet -- the sections only exist once the asset list has arrived -- so a
   * shared link straight to a section used to land at the top of the page.
   */
  useEffect(() => {
    if (!assetInfo) {
      return;
    }
    const id = window.location.hash.slice(1);
    if (id === "") {
      return;
    }
    document.getElementById(id)?.scrollIntoView();
  }, [assetInfo]);
  if (!assetInfo) {
    return (
      <div className="card">
        <div className="card-body p-3 d-flex align-items-center gap-2">
          <span
            className="spinner-border spinner-border-sm"
            role="status"
            aria-hidden="true"
          />
          {tran("Loading...")}
        </div>
      </div>
    );
  }
  return (
    <div className="pb-5">
      <div className="card mb-3">
        <div className="card-body p-3">
          <h1 className="app-page-title mb-2">
            <i className="bi bi-folder highlight-color" />
            {tran("Shared")}
          </h1>
          <div
            className="d-flex gap-2 align-items-center"
            style={{ color: "var(--app-yellow-green)" }}
          >
            <i className="bi bi-unlock-fill" />
            <strong>
              {tran(
                "All assets on this page are in the public domain and can be" +
                  " used freely.",
              )}
            </strong>
          </div>
          <SectionJumpLinksComp assetInfo={assetInfo} />
        </div>
      </div>
      {SECTIONS.map((section) => {
        return (
          <AssetSectionComp
            key={section.id}
            id={section.id}
            icon={section.icon}
            title={section.title}
            filePaths={assetInfo[section.key]}
            renderMedia={section.renderMedia}
          />
        );
      })}
    </div>
  );
}
