import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type { TrustedLinkSites } from "./markdown";

export { markedLink } from "./link-marks";

type MarkdownLinkCopy = {
  title: string;
  cancel: string;
  open: string;
  alwaysOpen: (site: string) => string;
};

const defaultMarkdownLinkCopy: MarkdownLinkCopy = {
  title: "Open external link?",
  cancel: "Cancel",
  open: "Open",
  alwaysOpen: (site) => `Always open ${site}`,
};

type MarkdownLinkTrust = {
  /** Sites the reader opens without the prompt. */
  sites: TrustedLinkSites;
  /** Saves a link's site as trusted; null where the app cannot. A failed save is ignored. */
  trust: ((url: string) => void) | null;
};

const CopyContext = createContext<MarkdownLinkCopy>(defaultMarkdownLinkCopy);
const OriginContext = createContext<string | null>(null);
const TrustContext = createContext<MarkdownLinkTrust>({ sites: [], trust: null });

/** Opens a link inside the app; false leaves it to open as usual. */
type OpenLinkInApp = (href: string) => boolean;
const OpenInAppContext = createContext<OpenLinkInApp | null>(null);

export function MarkdownLinkPromptProvider({
  copy = defaultMarkdownLinkCopy,
  appOrigin = null,
  trustedSites = [],
  trustSite,
  openInApp = null,
  children,
}: {
  copy?: MarkdownLinkCopy;
  appOrigin?: string | null;
  trustedSites?: TrustedLinkSites;
  /** Saves the site of a link the reader chose to always open. */
  trustSite?: (url: string) => unknown;
  /** Stable, so the chat below does not redraw with its provider. */
  openInApp?: OpenLinkInApp | null;
  children: ReactNode;
}) {
  const trust = useMemo<MarkdownLinkTrust>(
    () => ({
      sites: trustedSites,
      trust: trustSite
        ? (url) => {
            // The link opens either way; a site that failed to save asks again next time.
            void Promise.resolve()
              .then(() => trustSite(url))
              .catch(() => undefined);
          }
        : null,
    }),
    [trustedSites, trustSite],
  );
  return (
    <CopyContext.Provider value={copy}>
      <OriginContext.Provider value={appOrigin}>
        <TrustContext.Provider value={trust}>
          <OpenInAppContext.Provider value={openInApp}>{children}</OpenInAppContext.Provider>
        </TrustContext.Provider>
      </OriginContext.Provider>
    </CopyContext.Provider>
  );
}

export function useMarkdownLinkCopy() {
  return useContext(CopyContext);
}

export function useMarkdownLinkAppOrigin() {
  return useContext(OriginContext);
}

export function useOpenLinkInApp() {
  return useContext(OpenInAppContext);
}

export function useMarkdownLinkTrust() {
  return useContext(TrustContext);
}
