import { afterAll, describe, expect, it } from "@jest/globals";
import dotenv from "dotenv";

dotenv.config();

afterAll(() => {
  // Cleanup
});

describe("Plugin tests", () => {
  it("Should have valid manifest with time-label events", async () => {
    const manifest = (await import("../manifest.json")).default;
    expect(manifest["ubiquity:listeners"]).toContain("issues.opened");
    expect(manifest["ubiquity:listeners"]).toContain("issues.edited");
    expect(manifest.name).toBe("@ubiquity-os/time-label");
  });
});
