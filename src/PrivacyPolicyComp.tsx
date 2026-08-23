import type { ReactNode } from "react";

import { useLocale, useTran } from "./lang/langHelpers";

/*
 * The substance here is `PRIVACY_POLICY.md` from the desktop app repo -- one
 * policy, two surfaces, so they cannot drift into saying different things.
 * When that file changes, change this one.
 *
 * TRANSLATION: headings and the standing notice go through `tran`, and the
 * body of the policy deliberately does NOT. This is a legal document, and a
 * mistranslated one is worse than an untranslated one -- a reader would act on
 * text that does not say what the policy says. So a non-English reader gets a
 * page that navigates in their language and states, in their language, that
 * the English body is the version that applies. Replace this arrangement only
 * with a translation someone is willing to stand behind.
 *
 * The one section with no counterpart there is "This website", because the
 * app's policy describes a local desktop program and says nothing about the
 * site that hands out its installers. Everything claimed in that section is
 * checkable against this repo: no analytics or third-party scripts are
 * loaded (`index.html` and `src/` contain none), the only browser storage is
 * the two keys written by `themeHelpers.ts` and `lang/langHelpers.ts`, and
 * the JSON the pages fetch is served from this same origin. Khmer ships as a
 * self-hosted font for the same reason -- a Google Fonts link would make the
 * "no third-party requests" claim above false.
 */

const EFFECTIVE_DATE = "October 17, 2025";
const CONTACT_EMAIL = "owf2025@gmail.com";
const GITHUB_URL = "https://github.com/OpenWorshipApp/open-worship-app-dt";

function SectionComp({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="card mb-3">
      <div className="card-header">
        <i className={`bi ${icon} highlight-color me-2`} />
        <h2 className="mb-0" style={{ fontSize: "var(--app-text-lg)" }}>
          {title}
        </h2>
      </div>
      <div className="card-body p-3">{children}</div>
    </section>
  );
}

export default function PrivacyPolicyComp() {
  const tran = useTran();
  const locale = useLocale();
  const isTranslated = locale === "en-US";
  return (
    <div className="pb-5">
      <div className="card mb-3">
        <div className="card-body p-3 p-md-4">
          <h1 className="app-page-title mb-2">
            <i className="bi bi-shield-lock highlight-color" />
            {tran("Privacy Policy")}
          </h1>
          <p className="text-muted mb-2">
            {tran("For Open Worship app and this website.")}
          </p>
          {isTranslated ? null : (
            <div className="alert alert-warning d-flex gap-2 py-2 mb-2">
              <i className="bi bi-exclamation-triangle-fill" />
              <div>
                {tran(
                  "This page is not yet translated. The English text below" +
                    " is the version that applies.",
                )}
              </div>
            </div>
          )}
          <div className="d-flex flex-wrap gap-2 small app-data">
            <span className="badge text-bg-secondary">
              Effective: {EFFECTIVE_DATE}
            </span>
            <span className="badge text-bg-secondary">
              Last updated: {EFFECTIVE_DATE}
            </span>
          </div>
        </div>
      </div>

      <SectionComp icon="bi-info-circle" title="Overview">
        <p className="mb-0">
          Open Worship app ("we", "our", or "the App") is committed to
          protecting your privacy. This policy explains how we collect, use and
          safeguard information when you use our open-source worship service
          application.
        </p>
      </SectionComp>

      <SectionComp icon="bi-hdd" title="Information we collect">
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Local data storage</h3>
        <p>
          The application runs as a local desktop program and stores its data on
          your own device:
        </p>
        <ul>
          <li>
            <strong>User preferences</strong> -- language, display preferences
            and application configuration
          </li>
          <li>
            <strong>Content files</strong> -- Bible translations, lyrics,
            presenting flows, background images/videos/sounds, and worship
            documents you import or create
          </li>
          <li>
            <strong>Directory paths</strong> -- the folders you pick for storing
            worship content
          </li>
          <li>
            <strong>Application settings</strong> -- window positions, font
            sizes, colours and other customisation
          </li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>
          What we do <em>not</em> collect
        </h3>
        <ul className="mb-0">
          <li>
            <strong>Personal information</strong> -- no names, email addresses,
            phone numbers or other identifiers
          </li>
          <li>
            <strong>Usage analytics</strong> -- we do not track how you use the
            application
          </li>
          <li>
            <strong>Location data</strong> -- we do not access or store your
            geographic location
          </li>
          <li>
            <strong>Network activity</strong> -- we do not monitor your browsing
          </li>
          <li>
            <strong>Device information</strong> -- no hardware identifiers or
            device specifications
          </li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-globe" title="This website">
        <p>
          This site exists to hand out the installers and the shared,
          public-domain media. It is a set of static files on Amazon S3, served
          through CloudFront.
        </p>
        <ul>
          <li>
            <strong>No analytics and no tracking scripts.</strong> The pages
            load no third-party JavaScript, no tracking pixels and no
            advertising code.
          </li>
          <li>
            <strong>No cookies.</strong> The only things kept in your browser
            are two <code className="app-mono">localStorage</code> entries: the
            theme you chose (light, dark or system) and the language you chose.
            Neither leaves your browser, and clearing your site data removes
            them.
          </li>
          <li>
            <strong>Language detection.</strong> On a first visit the page
            reads the language list your browser already sends with every
            request, purely to pick a starting language. That happens inside
            your browser and the result is not reported anywhere.
          </li>
          <li>
            <strong>No accounts.</strong> There is nothing to sign up for and no
            form that asks who you are.
          </li>
          <li>
            <strong>Standard server logs.</strong> Like any web host, our
            hosting provider records ordinary request data (IP address,
            timestamp, requested file, user agent) for delivery and abuse
            protection. We do not use those logs to build a profile of you.
          </li>
          <li>
            <strong>Links off-site.</strong> Following a link to GitHub, YouTube
            or one of the beta editors takes you to a service with its own
            privacy policy, which governs what happens there.
          </li>
        </ul>
        <p className="mb-0">
          The version-check parameter in a download link (
          <code className="app-mono">?mv=</code>) is read by your own browser to
          tell you whether your copy is current. It is not sent anywhere.
        </p>
      </SectionComp>

      <SectionComp icon="bi-gear" title="How we use information">
        <p>The information stored locally on your device is used solely to:</p>
        <ul className="mb-0">
          <li>Maintain your application preferences and settings</li>
          <li>Store and organise your worship content</li>
          <li>Provide functionality for worship service presentations</li>
          <li>Remember your selected directories and file paths</li>
          <li>Preserve your customisation between sessions</li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-lock" title="Data storage and security">
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Local storage</h3>
        <ul>
          <li>All data is stored locally on your device</li>
          <li>
            No data is transmitted to external servers, except for optional
            Bible downloads
          </li>
          <li>You have full control and can delete it at any time</li>
          <li>Data is stored in standard formats, in directories you specify</li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>
          Bible downloads (optional)
        </h3>
        <ul className="mb-0">
          <li>Downloads come from publicly available Bible databases</li>
          <li>We do not track which Bibles you download</li>
          <li>Downloaded content is stored locally on your device</li>
          <li>You can delete downloaded Bibles at any time</li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-box-arrow-up-right" title="Third-party services">
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Bible content</h3>
        <ul>
          <li>
            Some Bible translations may be downloaded from third-party sources
          </li>
          <li>
            Each translation may carry its own copyright and usage terms, which
            the app displays
          </li>
          <li>Please respect the licensing terms of each translation</li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>
          No analytics or tracking
        </h3>
        <ul className="mb-0">
          <li>
            We do not use Google Analytics, Facebook tracking or similar
            services
          </li>
          <li>We do not embed third-party tracking pixels or cookies</li>
          <li>
            The application does not connect to social media platforms
            automatically
          </li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-person-check" title="Your control over data">
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Access</h3>
        <ul>
          <li>Your data lives in folders you chose on your device</li>
          <li>You can access, copy or back it up at any time</li>
          <li>Settings are stored in standard configuration files</li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Deletion</h3>
        <ul>
          <li>Uninstalling removes the program files</li>
          <li>
            Your content files stay in the directories you specified unless you
            delete them
          </li>
          <li>You can clear application settings from inside the app</li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>Portability</h3>
        <ul className="mb-0">
          <li>Content is stored in standard formats (JSON, images, videos)</li>
          <li>You can back up, transfer or migrate it freely</li>
          <li>No vendor lock-in -- your data works with other applications</li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-people" title="Children's privacy">
        <p className="mb-0">
          Open Worship app does not knowingly collect any information from
          children under 13. The application is designed for use in religious
          settings and does not target children. If you believe a child has
          provided information through the app, please contact us.
        </p>
      </SectionComp>

      <SectionComp icon="bi-github" title="Open source transparency">
        <ul className="mb-0">
          <li>Our source code is publicly available for review</li>
          <li>
            You can verify these practices by reading the code at{" "}
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              the repository
              <i className="bi bi-box-arrow-up-right ms-1" />
            </a>
          </li>
          <li>Community contributions are welcome and reviewed publicly</li>
          <li>No hidden data collection or tracking mechanisms</li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-shield-exclamation" title="Data breach notification">
        <p className="mb-0">
          Because all data is stored locally on your device, we cannot access it
          remotely and cannot experience a breach of your personal information.
          Your data security depends on your own device security, so we
          recommend keeping regular backups of important worship content.
        </p>
      </SectionComp>

      <SectionComp icon="bi-bank" title="Legal rights">
        <h3 style={{ fontSize: "var(--app-text-md)" }}>
          Legal basis for processing (GDPR)
        </h3>
        <ul>
          <li>
            We process data on the basis of legitimate interests for
            application functionality
          </li>
          <li>All processing occurs locally on your device</li>
          <li>
            You have the right to access, rectify and delete your data at any
            time
          </li>
          <li>
            You have the right to data portability -- your data is already
            portable
          </li>
          <li>
            You have the right to object to processing, by uninstalling the
            application
          </li>
        </ul>
        <h3 style={{ fontSize: "var(--app-text-md)" }}>
          California privacy rights (CCPA)
        </h3>
        <ul className="mb-0">
          <li>We do not sell personal information</li>
          <li>
            We do not share personal information with third parties for
            marketing
          </li>
          <li>You have the right to know what is collected -- listed above</li>
          <li>
            You have the right to delete your information, by uninstalling or
            deleting the files
          </li>
          <li>
            You have the right to non-discrimination for exercising these rights
          </li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-clock-history" title="Retention and changes">
        <ul>
          <li>
            <strong>Application settings</strong> -- kept until you clear them
            or uninstall
          </li>
          <li>
            <strong>Content files</strong> -- kept until you delete them
          </li>
          <li>
            <strong>Temporary files</strong> -- cleared when the application
            closes
          </li>
          <li>
            <strong>Cache files</strong> -- cleared automatically, or from app
            settings
          </li>
        </ul>
        <p className="mb-0">
          We may update this policy occasionally. When we do, we will change the
          "Last updated" date above, post the new policy in the code repository,
          and highlight significant changes in the release notes.
        </p>
      </SectionComp>

      <SectionComp icon="bi-globe2" title="International users">
        <ul className="mb-0">
          <li>All data processing occurs locally on your device</li>
          <li>
            Our application transfers no data across international borders
          </li>
          <li>Local data protection laws in your jurisdiction apply</li>
          <li>
            You are responsible for compliance with local regulations regarding
            content
          </li>
        </ul>
      </SectionComp>

      <SectionComp icon="bi-envelope" title="Contact">
        <p>For privacy-related questions or concerns:</p>
        <ul className="mb-0">
          <li>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            <strong>Repository:</strong>{" "}
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              {GITHUB_URL}
              <i className="bi bi-box-arrow-up-right ms-1" />
            </a>
          </li>
          <li>
            <strong>Website:</strong>{" "}
            <a href="https://www.openworship.app">https://www.openworship.app</a>
          </li>
        </ul>
      </SectionComp>

      <div className="card">
        <div className="card-body p-3 small text-muted">
          <div>
            <strong>Open source licence:</strong> this application is released
            under an open-source licence. See{" "}
            <a
              href={`${GITHUB_URL}/blob/main/LICENSE.txt`}
              target="_blank"
              rel="noopener noreferrer"
            >
              LICENSE.txt
            </a>{" "}
            for details.
          </div>
          <div>
            <strong>Copyright:</strong> Open Worship Foundation 2025
          </div>
          <div className="mt-2">
            This Privacy Policy is part of our commitment to transparency and
            user privacy in the open-source community.
          </div>
        </div>
      </div>
    </div>
  );
}
