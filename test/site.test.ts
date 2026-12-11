import { describe, expect, it } from "vitest";
import { checkSite } from "../src/config/site";

describe("launching", () => {
  it("is refused until there is an owner and an email", () => {
    expect(() => checkSite({ launched: true, owner: null, email: "a@example.com" })).toThrow();
    expect(() => checkSite({ launched: true, owner: "A", email: null })).toThrow();
    expect(checkSite({ launched: true, owner: "A", email: "a@example.com" }).launched).toBe(true);
    expect(checkSite({ launched: false, owner: null, email: null }).launched).toBe(false);
  });
});
