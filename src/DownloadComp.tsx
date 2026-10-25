/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, use, useEffect, useMemo, useState } from "react";
import {
  checkIsVersionOutdated,
  useAppStateAsync,
  getTrueSystemInfo,
  rootUrl,
  checkingVersion,
  checkIsSafari,
} from "./helpers";
import MacInstructionComp from "./MacInstructionComp";
import { useTran } from "./lang/langHelpers";

const AppleInstructionVisibleContext = createContext({
  isVisible: false,
  toggle: (_isVisible: boolean) => {},
});

function useAppleInstructionVisible() {
  return use(AppleInstructionVisibleContext);
}

async function getDownloadInfo(infoPath: string) {
  const cacheBuster = new Date().getTime();
  const url = `${rootUrl}${infoPath}?_=${cacheBuster}`;
  const res = await fetch(url);
  try {
    return await res.json();
  } catch (error) {
    console.error("Failed to fetch download info:", error);
  }
  return null;
}

function toTargetDownloadInfoPath(targetKey: string) {
  return `/download/${targetKey}/info.json`;
}

function getOsNameAndIcon({
  isWindows,
  isMac,
  isLinux,
}: {
  isWindows: boolean;
  isMac: boolean;
  isLinux: boolean;
}) {
  if (isWindows) {
    return (
      <>
        Windows{" "}
        <i
          className="bi bi-windows"
          title="Windows"
          style={{
            color: "#0074cd",
          }}
        />
      </>
    );
  }
  if (isMac) {
    return (
      <>
        Mac <i className="bi bi-apple" title="Mac" />
      </>
    );
  }
  if (isLinux) {
    return (
      <>
        Linux <i className="bi bi-tux" title="Linux" />
      </>
    );
  }
  return null;
}

function getArchInfo(targetDownloadInfo: any) {
  return !targetDownloadInfo.is64System ? (
    " 32bit"
  ) : targetDownloadInfo.isArm64 ? (
    <a href="https://en.wikipedia.org/wiki/AArch64" target="_blank">
      {" "}
      Arm64
    </a>
  ) : (
    <a href="https://en.wikipedia.org/wiki/X86-64" target="_blank">
      {" "}
      64bit
    </a>
  );
}

function getInfo(targetDownloadInfo: any) {
  if (targetDownloadInfo.isMac) {
    return (
      <>
        {targetDownloadInfo.isUniversal ? (
          " Universal"
        ) : targetDownloadInfo.isArm64 ? (
          <a href="https://support.apple.com/en-us/116943" target="_blank">
            {" "}
            Apple Silicon
          </a>
        ) : (
          " Intel"
        )}
      </>
    );
  }
  if (targetDownloadInfo.isWindows) {
    return getArchInfo(targetDownloadInfo);
  }
  if (targetDownloadInfo.isLinux) {
    return (
      <>
        {targetDownloadInfo.isUbuntu ? (
          <i
            className="bi bi-ubuntu"
            title="Ubuntu"
            style={{ color: "hsl(15.5, 82%, 52%)" }}
          />
        ) : targetDownloadInfo.isFedora ? (
          <img
            title="Fedora"
            width={16}
            height={16}
            src="/fedora-logo.png"
            alt="Fedora"
            style={{
              marginTop: "4px",
            }}
          />
        ) : null}
        {getArchInfo(targetDownloadInfo)}
      </>
    );
  }
}

/*
 * A checksum is 128 hex characters, and nobody verifies one by eye -- they
 * copy it and let `sha512sum` compare. Showing all 128 spent two full lines
 * of every download card on a string that is only ever read by a machine, so
 * it is truncated to a single ellipsised line. The whole value stays one
 * click away on the copy button, and on the `title` for a hover.
 *
 * `.app-data` pins the digit widths, the same treatment the console gives its
 * numeric readouts.
 */
function ChecksumComp({ checksum }: { checksum: string }) {
  const tran = useTran();
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const timeoutId = setTimeout(() => {
      setIsCopied(false);
    }, 5000);
    return () => {
      clearTimeout(timeoutId);
    };
  }, [isCopied]);
  return (
    <div className="mt-1 small">
      <div className="d-flex align-items-center gap-1 text-muted">
        <a
          href="https://en.wikipedia.org/wiki/Checksum"
          target="_blank"
          rel="noopener noreferrer"
        >
          {tran("Checksum")}
        </a>
        <span>(sha512)</span>
        {/*
         * A real button. This was an `<i role="button" tabIndex={0}>` with
         * only an `onClick`, which a mouse could press and a keyboard could
         * reach but not operate -- Enter and Space do nothing on an icon. It
         * is the same control `SharedComp` uses to copy a URL, label and all,
         * so the two copy actions on the site read as one.
         */}
        <button
          type="button"
          className="btn btn-sm btn-app-accent-outline py-0 ms-auto"
          title={tran("Copy the checksum")}
          onClick={() => {
            navigator.clipboard.writeText(checksum).then(
              () => {
                setIsCopied(true);
              },
              (error) => {
                console.error("Failed to copy: ", error);
              },
            );
          }}
        >
          <span className="d-none d-md-inline me-1">
            {isCopied ? tran("Copied!") : tran("Copy")}
          </span>
          <i
            className={"bi bi-" + (isCopied ? "clipboard-check" : "copy")}
            style={isCopied ? { color: "var(--app-yellow-green)" } : undefined}
          />
        </button>
      </div>
      <div
        className="app-mono app-data app-ellipsis text-muted"
        title={checksum}
      >
        {checksum}
      </div>
    </div>
  );
}

function RenderDownloadLinks({ items }: { items: any[] }) {
  return (
    <div className="d-flex flex-wrap gap-2">
      {items.map((item: any) => {
        return (
          <div
            key={item.fileFullName}
            className="app-border-white-round p-2 flex-grow-1"
            style={{ minWidth: "min(100%, 260px)" }}
          >
            {/*
             * `download` saves the file without opening a blank tab first;
             * `target` stays for the cross-origin case (dev, where the files
             * come from the live site) in which the attribute is ignored and
             * the page would otherwise navigate away.
             */}
            <a
              href={`${rootUrl}/${item.publicPath}`}
              className="btn btn-sm btn-app-accent w-100 app-ellipsis"
              download
              target="_blank"
              rel="noopener noreferrer"
              title={item.fileFullName}
            >
              <i className="bi bi-download me-1" />
              <strong>{item.fileFullName}</strong>
            </a>
            <ChecksumComp checksum={item.checksum} />
          </div>
        );
      })}
    </div>
  );
}

function RenderInstructionToggle({
  targetDownloadInfo,
}: {
  targetDownloadInfo: any;
}) {
  const {
    isVisible: isInstructionVisible,
    toggle: setAppleInstructionsVisible,
  } = useAppleInstructionVisible();
  const tran = useTran();
  if (!targetDownloadInfo.isMac) {
    return null;
  }
  return (
    <button
      type="button"
      className="btn btn-sm app-round-icon"
      title={tran(
        isInstructionVisible
          ? "Hide the macOS instructions"
          : "Show the macOS instructions",
      )}
      aria-pressed={isInstructionVisible}
      onClick={() => {
        setAppleInstructionsVisible(!isInstructionVisible);
      }}
    >
      <i
        className={
          "bi bi-" + (isInstructionVisible ? "lightbulb-fill" : "lightbulb")
        }
        style={{
          color: isInstructionVisible
            ? "var(--app-yellow-green)"
            : "var(--app-accent-strong)",
        }}
      />
    </button>
  );
}

function DownloadAndIconComp() {
  return (
    <>
      Download <i className="bi bi-download" />
    </>
  );
}

/*
 * The installer and the portable zip used to sit side by side as equals, and
 * a first-time visitor has no way to tell which one they want -- two big
 * buttons for the same release reads as a choice they have to make.
 *
 * The installer IS the answer for almost everyone, so it stays open and the
 * portable folds away behind a disclosure. The exception matters: when a
 * target ships no installer, the portable is the only way to get the app, so
 * it opens by default rather than hiding the download behind a click.
 */
function PortableSectionComp({
  portables,
  hasInstaller,
}: {
  portables: any[];
  hasInstaller: boolean;
}) {
  const tran = useTran();
  const [isOpen, setIsOpen] = useState(!hasInstaller);
  if (!portables.length) {
    return null;
  }
  return (
    <div className="mb-3">
      <button
        type="button"
        className="btn btn-sm btn-app-accent-outline w-100 d-flex align-items-center gap-1"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        <i className={"bi bi-chevron-" + (isOpen ? "down" : "right")} />
        <i className="bi bi-file-earmark-zip" />
        <span>{tran("Portable zip")}</span>
        <span className="text-muted small ms-auto">
          {isOpen ? tran("Hide") : tran("No install needed")}
        </span>
      </button>
      {isOpen ? (
        <div className="mt-2">
          <RenderDownloadLinks items={portables} />
        </div>
      ) : null}
    </div>
  );
}

function RenderDownloadItem({
  targetKey,
  setMatchVersion,
  // A single recommended build in a half-width column left the other half of
  // the row empty, which read as a missing card rather than as a layout.
  columnClassName = "col-12 col-lg-6",
}: {
  targetKey: string;
  setMatchVersion?: (data: any) => void;
  columnClassName?: string;
}) {
  const tran = useTran();
  const [targetDownloadInfo, setTargetDownloadInfo] =
    useAppStateAsync(async () => {
      const data = await getDownloadInfo(toTargetDownloadInfoPath(targetKey));
      setMatchVersion?.(data);
      return data;
    }, [targetKey, setMatchVersion]);
  if (targetDownloadInfo === undefined) {
    return (
      <div className={columnClassName}>
        <div className="card h-100">
          <div className="card-body p-3 d-flex align-items-center gap-2">
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            />
            {tran("Loading {name}...", { name: targetKey })}
          </div>
        </div>
      </div>
    );
  }
  if (targetDownloadInfo === null) {
    return (
      <div className={columnClassName}>
        <div className="card h-100">
          <div className="card-body p-3">
            <div className="mb-2">
              {tran("Failed to load {name}.", { name: targetKey })}
            </div>
            <button
              className="btn btn-sm btn-app-accent-outline"
              onClick={() => {
                setTargetDownloadInfo(undefined);
                getDownloadInfo(toTargetDownloadInfoPath(targetKey)).then(
                  (newInfo) => {
                    if (setMatchVersion) {
                      setMatchVersion(newInfo);
                    }
                    setTargetDownloadInfo(newInfo);
                  },
                );
              }}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              {tran("Retry")}
            </button>
          </div>
        </div>
      </div>
    );
  }
  const installers = targetDownloadInfo.installer ?? [];
  const portables = targetDownloadInfo.portable ?? [];
  return (
    <div className={columnClassName}>
      <div className="card h-100">
        <div className="card-header gap-2">
          <div className="d-flex align-items-center gap-2 flex-fill">
            <strong>{getOsNameAndIcon(targetDownloadInfo)}</strong>
            <span className="text-muted">{getInfo(targetDownloadInfo)}</span>
            <span className="badge text-bg-secondary app-data">
              {targetDownloadInfo.version}
            </span>
          </div>
          <RenderInstructionToggle targetDownloadInfo={targetDownloadInfo} />
        </div>
        <div className="card-body p-3">
          {installers.length ? (
            <div className="mb-3">
              <div className="text-muted small mb-1">
                <DownloadAndIconComp /> {tran("Installer here:")}
              </div>
              <RenderDownloadLinks items={installers} />
            </div>
          ) : null}
          <PortableSectionComp
            portables={portables}
            hasInstaller={installers.length > 0}
          />
          <div className="d-flex flex-wrap align-items-baseline gap-1 small">
            <strong>{tran("Commit ID:")}</strong>
            <a
              className="app-mono app-data app-ellipsis"
              style={{ maxWidth: "250px" }}
              href={
                "https://github.com/OpenWorshipApp/open-worship-app-dt/tree/" +
                targetDownloadInfo.commitID
              }
              title={targetDownloadInfo.commitID}
              target="_blank"
              rel="noopener noreferrer"
            >
              {targetDownloadInfo.commitID}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/*
 * Every build for every platform, open by default, sat directly under the one
 * build that was actually picked for this machine -- so the page answered
 * "which one do I want" and then immediately undermined it with eight more
 * equally loud answers. Folded away, and the count goes on the toggle so it
 * is clear what is behind it.
 *
 * The cards mount only once opened, which also means their `info.json` fetch
 * (one per target) does not fire on a visit that never expands the section.
 */
function OtherDownloadsComp({ targetKeys }: { targetKeys: string[] }) {
  const tran = useTran();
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
        <i className="bi bi-hdd-stack" />
        <span className="app-page-title mb-0">{tran("Other Downloads")}</span>
        <span className="badge text-bg-secondary app-data ms-auto">
          {targetKeys.length}
        </span>
      </button>
      {isOpen ? (
        <div className="row g-3 mt-0">
          {targetKeys.map((key) => {
            return <RenderDownloadItem key={key} targetKey={key} />;
          })}
        </div>
      ) : (
        <div className="text-muted small mt-2">
          {tran("Builds for other systems and CPU architectures.")}
        </div>
      )}
    </>
  );
}

function RenderVersionChecking({ data }: { data: any }) {
  const tran = useTran();
  const isOutdated = useMemo(() => {
    if (checkingVersion === "" || data === null) {
      return false;
    }
    try {
      return checkIsVersionOutdated(checkingVersion, data.version);
    } catch (error) {
      console.error(error);
    }
    return false;
  }, [data]);
  if (checkingVersion === "" || data === null) {
    return null;
  }
  return (
    <span className="ms-2 small app-data">
      {isOutdated ? (
        <span className="badge text-bg-danger">
          <i className="bi bi-exclamation-triangle-fill me-1" />(
          {checkingVersion}) {tran("Your Version is Outdated")}
        </span>
      ) : (
        <span className="badge text-bg-success">
          <i className="bi bi-check-circle-fill me-1" />({checkingVersion}){" "}
          {tran("Your Version is Up-to-date")}
        </span>
      )}
    </span>
  );
}

function getYoutubeInstallLink(recommendedData: [any, any][]) {
  return recommendedData
    .map(([_, { isWindows, isMac }]) => {
      if (isWindows) {
        return "https://youtu.be/o7ej5Od62qU";
      }
      if (isMac) {
        return "https://youtu.be/wEQtSFY5LV8";
      }
      return null;
    })
    .filter((link) => link !== null) as string[];
}

const downloadInfoPath = "/download/info.json";
function RenderInfoComp({
  info,
  setInfo,
  trueSystemInfo,
}: {
  info: any;
  setInfo: (info: any) => void;
  trueSystemInfo: any;
}) {
  const tran = useTran();
  const [matchVersion, setMatchVersion] = useState<any>(null);
  if (info === undefined || trueSystemInfo === undefined) {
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
  if (trueSystemInfo === null) {
    return (
      <div className="alert alert-danger">
        {tran("Failed to load system info.")}
      </div>
    );
  }
  if (info === null) {
    return (
      <div className="card">
        <div className="card-body p-3">
          <div className="mb-2">{tran("Failed to load info.")}</div>
          <button
            className="btn btn-sm btn-app-accent-outline"
            onClick={() => {
              setInfo(undefined);
              getDownloadInfo(downloadInfoPath).then((newInfo) => {
                setInfo(newInfo);
              });
            }}
          >
            <i className="bi bi-arrow-clockwise me-1" />
            {tran("Retry")}
          </button>
        </div>
      </div>
    );
  }
  const recommendedData = Object.entries(info).filter(([_, value]) => {
    for (const [k, v] of Object.entries(trueSystemInfo)) {
      if ((value as any)[k] !== v) {
        return false;
      }
    }
    return true;
  });
  const otherData = Object.entries(info).filter(([key]) => {
    return !recommendedData.find(([k]) => k === key);
  });
  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <h2 className="app-page-title mb-0">
          <i className="bi bi-stars highlight-color" />
          {tran("Recommend Downloads")}
        </h2>
        <RenderVersionChecking data={matchVersion} />
      </div>
      {getYoutubeInstallLink(recommendedData).map((link) => {
        return (
          <a
            key={link}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-app-accent-outline mb-2"
          >
            {/*
             * The red stays on the glyph, not the label. `btn-outline-danger`
             * put #dc3545 text on the gray-700 shell -- about 2.2:1, and the
             * dimmest control on the page. The icon carries the YouTube cue
             * on its own, exactly as it does in the header.
             */}
            <i className="bi bi-youtube me-1" style={{ color: "red" }} />
            {tran("Watch how to install")}
          </a>
        );
      })}
      <div className="row g-3">
        {recommendedData.map(([key]) => {
          return (
            <RenderDownloadItem
              key={key}
              targetKey={key}
              setMatchVersion={setMatchVersion}
              columnClassName={
                recommendedData.length === 1 ? "col-12" : "col-12 col-lg-6"
              }
            />
          );
        })}
      </div>
      {otherData.length > 0 && (
        <OtherDownloadsComp targetKeys={otherData.map(([key]) => key)} />
      )}
    </div>
  );
}

export default function DownloadComp() {
  const tran = useTran();
  const [trueSystemInfo] = useAppStateAsync(getTrueSystemInfo, []);
  const [isAppleInstructionsVisible, setAppleInstructionsVisible] =
    useState(false);
  const [info, setInfo] = useAppStateAsync(
    getDownloadInfo.bind(null, downloadInfoPath),
    [],
  );
  const isSafari = useMemo(() => {
    return checkIsSafari();
  }, []);
  useEffect(() => {
    setAppleInstructionsVisible(!!trueSystemInfo?.isMac);
  }, [trueSystemInfo]);
  return (
    <AppleInstructionVisibleContext
      value={{
        isVisible: isAppleInstructionsVisible,
        toggle: setAppleInstructionsVisible,
      }}
    >
      {isSafari ? (
        <div className="alert alert-danger d-flex gap-2">
          <i className="bi bi-exclamation-triangle-fill" />
          <div>
            {tran(
              "Safari Browser fail to detect Apple CPU architecture, we do" +
                " not recommend using it for downloads. Please use Chrome," +
                " Edge, or Firefox for better experience.",
            )}
          </div>
        </div>
      ) : null}
      {isAppleInstructionsVisible ? <MacInstructionComp /> : null}
      <RenderInfoComp
        info={info}
        setInfo={setInfo}
        trueSystemInfo={trueSystemInfo}
      />
    </AppleInstructionVisibleContext>
  );
}
