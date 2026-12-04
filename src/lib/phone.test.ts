import { describe, expect, it } from "vitest";

import {
  normalizePhoneKey,
  rentalCustomerPhoneKey,
  toWhatsAppDigits,
  toWhatsAppUrl,
} from "./phone";

describe("toWhatsAppDigits", () => {
  it("turns national and country-coded forms into the same digits", () => {
    expect(toWhatsAppDigits("01001234567")).toBe("201001234567");
    expect(toWhatsAppDigits("+20 100 123 4567")).toBe("201001234567");
    expect(toWhatsAppDigits("1001234567")).toBe("201001234567");
  });

  it("returns null for empty or unusable input", () => {
    expect(toWhatsAppDigits(null)).toBeNull();
    expect(toWhatsAppDigits("  ")).toBeNull();
    expect(toWhatsAppDigits("abc")).toBeNull();
  });
});

describe("toWhatsAppUrl", () => {
  it("builds a wa.me link", () => {
    expect(toWhatsAppUrl("01001234567")).toBe("https://wa.me/201001234567");
    expect(toWhatsAppUrl(undefined)).toBeNull();
  });
});

describe("phone keys", () => {
  it("collapses every spelling of one number to one rental-customer key", () => {
    const spellings = ["0100 123 4567", "+201001234567", "1001234567"];
    const keys = new Set(spellings.map(rentalCustomerPhoneKey));
    expect(keys).toEqual(new Set(["1001234567"]));
  });

  it("normalizePhoneKey drops the country code but keeps a leading zero", () => {
    expect(normalizePhoneKey("201001234567")).toBe("1001234567");
    expect(normalizePhoneKey("01001234567")).toBe("01001234567");
    expect(normalizePhoneKey(null)).toBe("");
  });
});
