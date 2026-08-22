import { useTran } from "./lang/langHelpers";

export default function GoogleTranslateVigilantComp() {
  const tran = useTran();
  return (
    <div className="card">
      <div className="card-header">
        <h1 className="app-page-title mb-0">
          <i className="bi bi-translate highlight-color" />
          {tran("Google Translate Vigilant")}
        </h1>
      </div>
      <div className="card-body p-3">
        <div className="alert alert-warning d-flex gap-2 mb-0">
          <i className="bi bi-exclamation-triangle-fill" />
          <div>
            {tran(
              "Some text in Open Worship App is translated using Google" +
                " Translate. Please be aware that machine translations may" +
                " not always be accurate. Users are encouraged to verify" +
                " translations for correctness.",
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
