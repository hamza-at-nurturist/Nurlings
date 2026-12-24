import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const mobileRoot = path.resolve(import.meta.dirname, "..");
const read = (file: string) =>
  readFileSync(path.join(mobileRoot, file), "utf8").replace(/\s+/g, " ");

/**
 * With no Stripe the server reports `billingEnabled: false`, and the app must then show no
 * paywall, plan or credit entry. Both ways in are behind that flag.
 */
describe("mobile billing entries follow the server's billingEnabled flag", () => {
  it("only opens the paywall after the server says billing is on", () => {
    const gate = read("lib/billing/access-gate.tsx");
    // A server with billing off never reads billing status, so nothing can block or open the paywall.
    expect(gate).toContain('.billingEnabled ? "billing" : "self-hosted"');
    expect(gate).toContain('enabled: session.data === "billing",');
    expect(gate).toContain('if (access.state === "blocked") router.push("/paywall");');
    expect(read("lib/inbox/use-inbox.ts")).not.toContain('router.push("/paywall")');
  });

  it("only lists Billing in account settings when billing is on", () => {
    expect(read("app/(settings)/account.tsx")).toContain("me?.billingEnabled ? settingsLink(");
  });
});
