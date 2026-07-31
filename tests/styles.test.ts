import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const styles = readFileSync(resolve(process.cwd(), "styles.css"), "utf8");

describe("responsive consent styles", () => {
  it("only stretches dialog action buttons on mobile", () => {
    const mobileStyles = styles.slice(
      styles.indexOf("@media (max-width: 720px)"),
      styles.indexOf("@media (prefers-reduced-motion"),
    );

    expect(mobileStyles).toContain(".ayal-consent-dialog footer button");
    expect(mobileStyles).not.toContain(".ayal-consent-dialog button {");
  });
});
