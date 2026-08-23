import { useEffect, useState } from "react";
import { getTrueSystemInfo, useAppStateAsync } from "./helpers";
import { useTran } from "./lang/langHelpers";

function genSrc(isArm64: boolean) {
  const option = "#toolbar=0&navpanes=0&scrollbar=0";
  if (isArm64) {
    return "/instruction/arm/instruction.pdf" + option;
  }
  return "/instruction/intel/instruction.pdf" + option;
}

/*
 * These are terminal commands the reader has to retype exactly, so they are
 * the one place on the site that opts back INTO selection being easy: the
 * `.app-mono` block wraps instead of scrolling, and the copy button means the
 * quarantine flag can be cleared without transcribing a path by hand.
 */
function CommandComp({ command }: { command: string }) {
  const tran = useTran();
  /*
   * The copied state was a `classList.add("btn-outline-success")` on the live
   * node. That cannot work any more and would have failed silently: the
   * accent variant sets `--bs-btn-color` at `.app .btn-app-accent-outline`
   * (0,2,0), which outranks `.btn-outline-success` (0,1,0), so the class went
   * on and nothing changed colour. State plus an explicit label instead.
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
  return (
    <div className="app-border-white-round p-2 my-2 d-flex align-items-start gap-2">
      <code className="app-mono flex-fill">{command}</code>
      <button
        type="button"
        className="btn btn-sm btn-app-accent-outline"
        title={tran("Copy the command")}
        onClick={() => {
          navigator.clipboard.writeText(command);
          setIsCopied(true);
        }}
      >
        <i className={"bi bi-" + (isCopied ? "clipboard-check" : "copy")} />
        <span className="ms-1">
          {isCopied ? tran("Copied!") : tran("Copy")}
        </span>
      </button>
    </div>
  );
}

const QUARANTINE_COMMAND =
  'xattr -dr com.apple.quarantine "/Applications/Open Worship app.app"';
const CLEAR_COMMAND = 'xattr -cr "/Applications/Open Worship app.app"';

export default function MacInstructionComp() {
  const tran = useTran();
  const [trueSystemInfo] = useAppStateAsync(getTrueSystemInfo, []);
  if (!trueSystemInfo) {
    return null;
  }
  const src = genSrc(trueSystemInfo.isArm64);
  return (
    <div className="card mb-3">
      <div className="card-header">
        <h2 className="app-page-title mb-0" style={{ fontSize: "var(--app-text-lg)" }}>
          <i className="bi bi-apple" />
          {tran("Before you can run it on macOS")}
        </h2>
      </div>
      <div className="card-body p-3">
        <div className="alert alert-danger d-flex gap-2">
          <i className="bi bi-exclamation-triangle-fill" />
          <div>
            {tran(
              "Follow every step below to run the downloaded Open Worship" +
                " app. If you skip one, the app will not run properly.",
            )}{" "}
            <strong>{tran("Do not skip any steps!")}</strong>
          </div>
        </div>
        <div className="row g-3">
          <div className="col-12 col-xl-6">
            <ol className="mb-0">
              <li className="mb-2">{tran("Download Open Worship app.")}</li>
              <li className="mb-2">
                {tran(
                  "Open the downloaded file and drag the Open Worship app to" +
                    " your Applications folder.",
                )}
              </li>
              <li className="mb-2">
                {tran(
                  "In your Applications folder, open the Utilities folder" +
                    " and run the Terminal app.",
                )}
              </li>
              <li className="mb-2">
                {tran("In the Terminal app, type the following:")}
                <CommandComp command={QUARANTINE_COMMAND} />
                {tran(
                  "If you are on an Apple Silicon Mac (M1/M2/...), you may" +
                    " need to run this command too:",
                )}
                <CommandComp command={CLEAR_COMMAND} />
              </li>
              <li>{tran("Now Open Worship app should open correctly.")}</li>
            </ol>
          </div>
          <div className="col-12 col-xl-6">
            <div className="app-border-white-round p-2 h-100 d-flex flex-column">
              <div className="mb-2">
                <button
                  className="btn btn-sm btn-app-accent-outline"
                  onClick={() => {
                    window.open(src, "_blank");
                  }}
                >
                  <i className="bi bi-filetype-pdf me-1" />
                  {tran("Open in PDF Viewer")}
                </button>
              </div>
              <iframe
                title="macOS instructions"
                className="flex-fill w-100"
                style={{ minHeight: "420px", border: "none" }}
                src={src}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
