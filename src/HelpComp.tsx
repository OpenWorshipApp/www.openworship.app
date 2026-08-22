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
        <p className="mb-0">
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
      </div>
    </div>
  );
}
