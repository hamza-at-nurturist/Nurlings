import { isLoopbackAddress, isLoopbackHost, normalizeHost } from "@rakazo/contracts/network-host";
import type { ConfigContext, ExpoConfig } from "expo/config";
// Expo loads this file with Node's type stripping, which needs the explicit extension that
// TypeScript only allows with allowImportingTsExtensions.
// @ts-expect-error TS5097
import { brandExpoConfig, placeholderProblems, previewIdentity } from "./lib/brand-expo-config.ts";

const RELEASE_PROFILES = new Set([
  "production",
  "android-apk",
  "android-preview-apk",
  "diagnostic",
]);
/** EAS profiles that install on physical devices, so they need a reachable API URL. */
const DEVICE_PROFILES = new Set([...RELEASE_PROFILES, "preview"]);

export default ({ config }: ConfigContext): ExpoConfig => {
  const releaseContext = releaseApiUrlContext();
  if (releaseContext) {
    assertDeviceApiUrl(process.env.EXPO_PUBLIC_API_URL, releaseContext);
  }

  let result = brandExpoConfig(config as ExpoConfig);
  if (RELEASE_PROFILES.has(process.env.EAS_BUILD_PROFILE ?? "")) {
    const problems = placeholderProblems(result);
    if (problems.length > 0) {
      throw new Error(
        `Fill in the Nurlings Expo project before building a release: ${problems.join("; ")}.`,
      );
    }
  }
  const rpId = passkeyRpId(process.env.EXPO_PUBLIC_API_URL);
  if (rpId) {
    // Native passkeys only work for domains the binary is associated with, so the app reads the
    // same list at runtime to hide passkeys on other servers. Developer mode makes a
    // development-signed build fetch the association file itself, for a server on a private
    // network or VPN that Apple's CDN cannot reach.
    const mode = process.env.RAKAZO_PASSKEY_DEVELOPER_MODE === "1" ? "?mode=developer" : "";
    result = {
      ...result,
      ios: {
        ...result.ios,
        associatedDomains: [
          ...(result.ios?.associatedDomains ?? []),
          `webcredentials:${rpId}${mode}`,
        ],
      },
      extra: { ...result.extra, passkeyRpIds: [rpId] },
    };
  }

  const preview = process.env.NURLINGS_PREVIEW === "1";
  if (preview) result = previewIdentity(result);

  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  if (googleServicesFile && !preview) {
    result = { ...result, android: { ...result.android, googleServicesFile } };
  }

  // Native crash handling autolinks; upload build hooks are optional and require credentials.
  if (process.env.SENTRY_AUTH_TOKEN) {
    result = {
      ...result,
      plugins: [
        ...(result.plugins ?? []),
        [
          "@sentry/react-native/expo",
          {
            organization: process.env.SENTRY_ORG,
            project: process.env.SENTRY_PROJECT,
            url: process.env.SENTRY_URL,
            // R8 obfuscates release Java and Kotlin, so upload its mapping to read native stacks.
            experimental_android: {
              enableAndroidGradlePlugin: true,
              autoUploadProguardMapping: true,
              uploadNativeSymbols: false,
              includeNativeSources: false,
            },
          },
        ],
      ],
    };
  }
  return result;
};

/** Identifies EAS device profiles and Xcode iOS device Release builds that need a live API URL. */
function releaseApiUrlContext(): string | null {
  const profile = env("EAS_BUILD_PROFILE");
  if (profile && DEVICE_PROFILES.has(profile)) {
    return `EAS ${profile} environment`;
  }
  if (process.env.CONFIGURATION === "Release" && process.env.PLATFORM_NAME === "iphoneos") {
    return "Xcode iOS device Release build";
  }
  return null;
}

function assertDeviceApiUrl(rawApiUrl: string | undefined, releaseContext: string): void {
  const apiUrl = rawApiUrl?.trim();
  if (!apiUrl) {
    throw new Error(
      `EXPO_PUBLIC_API_URL must be set in the ${releaseContext} before building for physical devices.`,
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error("EXPO_PUBLIC_API_URL must be a valid URL.");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("EXPO_PUBLIC_API_URL must use HTTPS for physical-device builds.");
  }

  // Match the mobile client's endpoint normalizer, which requires an explicit `https://` prefix;
  // WHATWG `new URL()` accepts forms like `https:app.example.com` or `https:///host` that fail
  // runtime normalization or native URL parsing and fall back to localhost.
  if (/\s/.test(rawApiUrl ?? "") || !/^https:\/\/[^/\\]/i.test(apiUrl) || !parsed.hostname) {
    throw new Error("EXPO_PUBLIC_API_URL must be a valid https:// URL.");
  }

  const host = normalizeHost(parsed.hostname);
  if (
    isLoopbackHost(host) ||
    isLoopbackAddress(parsed.hostname) ||
    host === "0.0.0.0" ||
    host === "::" ||
    host === "::ffff:0:0"
  ) {
    throw new Error(
      "EXPO_PUBLIC_API_URL must not target localhost or a loopback address for physical-device builds.",
    );
  }
}

/** The default server's host when native passkeys can use it: HTTPS and a domain name. */
function passkeyRpId(apiUrl: string | undefined): string | null {
  let url: URL;
  try {
    url = new URL(apiUrl ?? "");
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || !host.includes(".")) return null;
  if (host.startsWith("[") || /^\d+(\.\d+){3}$/.test(host)) return null;
  return host;
}

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}
