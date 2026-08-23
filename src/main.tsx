import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import AppComp from "./AppComp.tsx";
import { initLang } from "./lang/langHelpers.ts";

/*
 * The locale's dictionary is a lazy chunk, so it has to land BEFORE the first
 * render. Rendering first would paint the whole page in English for a Khmer
 * visitor and then swap every string under them a moment later.
 *
 * `initLang` also stamps `<html lang>`, which the browser needs in place to
 * break Khmer lines at all -- see `src/lang/lang.css`.
 */
async function run() {
  await initLang();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <AppComp />
    </StrictMode>,
  );
}

run();
