import { useTran } from "./lang/langHelpers";

export default function HelpComp() {
  const tran = useTran();
  return (
    <div className="card">
      <div className="card-header">
        <h1 className="app-page-title mb-0">
          <i className="bi bi-question-circle highlight-color" />
          {tran("Help")}
        </h1>
      </div>
      <div className="card-body p-3">
        <p>
          {tran("For assistance, please contact us at")}{" "}
          <a href="mailto:info@openworship.app">
            info@openworship.app
            <i className="bi bi-envelope ms-1" />
          </a>
        </p>
        <p>
          {tran("Found a bug, or want a feature? Open an issue on")}{" "}
          <a
            href="https://github.com/OpenWorshipApp/open-worship-app-dt/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
            <i className="bi bi-box-arrow-up-right ms-1" />
          </a>
          .
        </p>
        {/* The third way to get help, and the one that answers the commonest
         * question -- "how do I install it" -- without a reply. */}
        <p className="mb-0">
          {tran("Installation walkthroughs are on our YouTube channel.")}{" "}
          <a
            href="https://www.youtube.com/@owf2025"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="bi bi-youtube me-1" style={{ color: "red" }} />
            YouTube
            <i className="bi bi-box-arrow-up-right ms-1" />
          </a>
        </p>
      </div>
    </div>
  );
}
