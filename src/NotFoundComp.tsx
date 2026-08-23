import { useTran } from "./lang/langHelpers";

/*
 * The host answers every unknown path with `index.html`, so a mistyped or
 * stale link used to land silently on the home page -- the visitor got the
 * hero and no word that the thing they asked for does not exist. This says
 * so, shows the path so a typo is visible, and offers the one way out.
 */
export default function NotFoundComp({ path }: { path: string }) {
  const tran = useTran();
  return (
    <div className="card">
      <div className="card-header">
        <h1 className="app-page-title mb-0">
          <i className="bi bi-signpost-split highlight-color" />
          {tran("Page not found")}
        </h1>
      </div>
      <div className="card-body p-3">
        <p>
          {tran("There is nothing at this address.")}{" "}
          <code className="app-mono">/{path}</code>
        </p>
        <a href="/" className="btn btn-sm btn-app-accent">
          <i className="bi bi-house-door-fill me-1" />
          {tran("Go to the home page")}
        </a>
      </div>
    </div>
  );
}
