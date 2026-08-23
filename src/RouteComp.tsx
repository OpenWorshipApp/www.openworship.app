import { useEffect, type ComponentType } from "react";

import DownloadComp from "./DownloadComp";
import HomeComp from "./HomeComp";
import SharedComp from "./SharedComp";
import HelpComp from "./HelpComp";
import NotFoundComp from "./NotFoundComp";
import { useRoute } from "./helpers";
import AIVigilantComp from "./AIVigilantComp";
import GoogleTranslateVigilantComp from "./GoogleTranslateVigilantComp";
import PrivacyPolicyComp from "./PrivacyPolicyComp";
import { useTran } from "./lang/langHelpers";

const SITE_NAME = "Open Worship app";

/*
 * One entry per page: the component, and the name the browser tab, history
 * and bookmarks show for it. The title strings are the same keys the header
 * and footer already translate, so a page is called one thing everywhere.
 */
const PAGES: Record<string, { title: string; Comp: ComponentType }> = {
  download: { title: "Download", Comp: DownloadComp },
  shared: { title: "Shared", Comp: SharedComp },
  help: { title: "Help", Comp: HelpComp },
  "privacy-policy": { title: "Privacy Policy", Comp: PrivacyPolicyComp },
  "ai-vigilant": { title: "AI Vigilant", Comp: AIVigilantComp },
  "google-translate-vigilant": {
    title: "Google Translate Vigilant",
    Comp: GoogleTranslateVigilantComp,
  },
};

/*
 * Every page used to be titled "Open Worship app", so five open tabs were
 * indistinguishable and the back button's history was a list of the same
 * entry. The page name goes first because a tab strip truncates from the
 * right, and the home page keeps the bare site name.
 */
function usePageTitle(pageTitle: string | null) {
  const tran = useTran();
  useEffect(() => {
    document.title =
      pageTitle === null ? SITE_NAME : `${tran(pageTitle)} · ${SITE_NAME}`;
  }, [pageTitle, tran]);
}

export default function RouteComp() {
  const route = useRoute();
  const page = route === "" ? null : (PAGES[route] ?? null);
  const isNotFound = route !== "" && page === null;
  usePageTitle(isNotFound ? "Page not found" : (page?.title ?? null));
  if (isNotFound) {
    return <NotFoundComp path={route} />;
  }
  if (page === null) {
    return <HomeComp />;
  }
  return <page.Comp />;
}
