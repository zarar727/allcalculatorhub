import { describe, expect, it } from "vitest";
import {
  currencyForCountry,
  currencyForLocale,
  currencyForTimeZone,
  defaultCurrency,
  detectCurrency,
  formatMoney,
  isCurrencyCode,
} from "@/lib/currency";

describe("currency detection", () => {
  it("maps countries to their currency", () => {
    expect(currencyForCountry("PK")).toBe("PKR");
    expect(currencyForCountry("AE")).toBe("AED");
    expect(currencyForCountry("SA")).toBe("SAR");
    expect(currencyForCountry("IN")).toBe("INR");
    expect(currencyForCountry("US")).toBe("USD");
    expect(currencyForCountry("GB")).toBe("GBP");
    expect(currencyForCountry("DE")).toBe("EUR");
    expect(currencyForCountry("FR")).toBe("EUR");
    expect(currencyForCountry("BD")).toBe("BDT");
    expect(currencyForCountry("CN")).toBe("CNY");
    expect(currencyForCountry("QA")).toBe("QAR");
    expect(currencyForCountry("KW")).toBe("KWD");
    expect(currencyForCountry("OM")).toBe("OMR");
    expect(currencyForCountry("BH")).toBe("BHD");
    expect(currencyForCountry("NG")).toBe("NGN");
    expect(currencyForCountry("EG")).toBe("EGP");
    expect(currencyForCountry("TR")).toBe("TRY");
    expect(currencyForCountry("pk")).toBe("PKR");
    expect(currencyForCountry("XX")).toBeNull();
    expect(currencyForCountry(null)).toBeNull();
    expect(currencyForCountry(undefined)).toBeNull();
  });

  it("reads the region from browser language", () => {
    expect(currencyForLocale("en-PK")).toBe("PKR");
    expect(currencyForLocale("ur-PK")).toBe("PKR");
    expect(currencyForLocale("en-AE")).toBe("AED");
    expect(currencyForLocale("ar-SA")).toBe("SAR");
    expect(currencyForLocale("hi-IN")).toBe("INR");
    expect(currencyForLocale("en-US")).toBe("USD");
    expect(currencyForLocale("en-GB")).toBe("GBP");
    expect(currencyForLocale("de-DE")).toBe("EUR");
    expect(currencyForLocale("zh-CN")).toBe("CNY");
    expect(currencyForLocale("en")).toBeNull();
    expect(currencyForLocale("ur")).toBeNull();
    expect(currencyForLocale(null)).toBeNull();
  });

  it("falls back to timezone", () => {
    expect(currencyForTimeZone("Asia/Karachi")).toBe("PKR");
    expect(currencyForTimeZone("Asia/Dubai")).toBe("AED");
    expect(currencyForTimeZone("Asia/Riyadh")).toBe("SAR");
    expect(currencyForTimeZone("Asia/Kolkata")).toBe("INR");
    expect(currencyForTimeZone("Europe/London")).toBe("GBP");
    expect(currencyForTimeZone("Europe/Berlin")).toBe("EUR");
    expect(currencyForTimeZone("America/New_York")).toBe("USD");
    expect(currencyForTimeZone("America/Toronto")).toBe("CAD");
    expect(currencyForTimeZone("Australia/Sydney")).toBe("AUD");
    expect(currencyForTimeZone("Pacific/Auckland")).toBeNull();
    expect(currencyForTimeZone(null)).toBeNull();
  });

  it("remembered choice beats detection", () => {
    expect(
      detectCurrency({ stored: "AED", languages: ["en-PK"], timeZone: "Asia/Karachi" }),
    ).toBe("AED");
  });

  it("language region beats timezone", () => {
    expect(detectCurrency({ languages: ["en", "en-AE"], timeZone: "Asia/Karachi" })).toBe("AED");
  });

  it("unknown visitor gets USD, never PKR by default", () => {
    expect(defaultCurrency).toBe("USD");
    expect(detectCurrency({})).toBe("USD");
    expect(detectCurrency({ stored: "bogus", languages: ["xx-YY"], timeZone: null })).toBe("USD");
  });
  it("South Africa maps to ZAR and formats with 2 decimals", () => {
    expect(currencyForCountry("ZA")).toBe("ZAR");
    expect(currencyForCountry("za")).toBe("ZAR");
    expect(currencyForLocale("en-ZA")).toBe("ZAR");
    expect(currencyForTimeZone("Africa/Johannesburg")).toBe("ZAR");
    expect(isCurrencyCode("ZAR")).toBe(true);
    expect(formatMoney(1234.5, "ZAR")).toBe("R 1,234.50");
    // Existing mappings unaffected.
    expect(currencyForCountry("PK")).toBe("PKR");
    expect(currencyForCountry("NG")).toBe("NGN");
    expect(currencyForCountry("OTHER")).toBeNull();
  });
});
