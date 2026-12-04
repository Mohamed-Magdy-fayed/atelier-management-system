import { describe, expect, it } from "vitest";

import {
  isValidBranchShortCode,
  normalizeBranchShortCode,
} from "./branch-short-code";

describe("branch short codes", () => {
  it("normalizes case, spaces and symbols", () => {
    expect(normalizeBranchShortCode(" ma-in ")).toBe("MAIN");
  });

  it("accepts 2 to 8 letters or digits only", () => {
    expect(isValidBranchShortCode("MAIN")).toBe(true);
    expect(isValidBranchShortCode("M")).toBe(false);
    expect(isValidBranchShortCode("ABCDEFGHI")).toBe(false);
    expect(isValidBranchShortCode("MA IN")).toBe(false);
  });
});
