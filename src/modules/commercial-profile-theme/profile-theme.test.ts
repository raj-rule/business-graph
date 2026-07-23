import { describe, expect, it } from "vitest";

import {
  allProfileThemeCapabilities,
  compileProfileTheme,
  contrastRatio,
  defaultProfileTheme,
  ProfileThemeCapabilityError,
} from "@/modules/commercial-profile-theme/profile-theme";

describe("Commercial Profile theme compiler", () => {
  it("compiles the accessible free default", () => {
    const compiled = compileProfileTheme(defaultProfileTheme);

    expect(compiled.cssVariables["--cp-brand"]).toBe("#cb4d22");
    expect(compiled.contrast.onBrand).toBeGreaterThanOrEqual(4.5);
    expect(compiled.contrast.actionOnCanvas).toBeGreaterThanOrEqual(4.5);
    expect(compiled.contrast.inkOnCanvas).toBeGreaterThanOrEqual(4.5);
  });

  it("corrects a brand colour that cannot act as accessible text", () => {
    const compiled = compileProfileTheme({
      ...defaultProfileTheme,
      palette: {
        ...defaultProfileTheme.palette,
        primary: "#f4c542",
      },
    });

    expect(compiled.cssVariables["--cp-brand-action"]).not.toBe("#f4c542");
    expect(compiled.contrast.actionOnCanvas).toBeGreaterThanOrEqual(4.5);
    expect(compiled.corrections).toHaveLength(1);
  });

  it("rejects inaccessible freedom when the premium capability is absent", () => {
    expect(() =>
      compileProfileTheme({
        ...defaultProfileTheme,
        paletteSource: "MANUAL",
        heroLayout: "EDITORIAL_SPLIT",
      }),
    ).toThrow(ProfileThemeCapabilityError);
  });

  it("accepts a fully enabled premium theme", () => {
    const compiled = compileProfileTheme(
      {
        ...defaultProfileTheme,
        paletteSource: "MANUAL",
        fontPair: "ARES_EDITORIAL",
        heroLayout: "EDITORIAL_SPLIT",
        productLayout: "FEATURE_STACK",
        capabilityLayout: "MATRIX",
        density: "SPACIOUS",
        motion: "EXPRESSIVE",
        decoration: "MATERIAL_FIELD",
        sectionOrder: [
          "overview",
          "products",
          "capabilities",
          "evidence",
          "intent",
          "company",
        ],
        featuredCapabilityId: "precision-fabrication",
      },
      new Set(allProfileThemeCapabilities),
    );

    expect(compiled.input.heroLayout).toBe("EDITORIAL_SPLIT");
    expect(compiled.contrast.inkOnSurface).toBeGreaterThanOrEqual(4.5);
  });

  it("rejects duplicate, missing or hidden required sections", () => {
    expect(() =>
      compileProfileTheme({
        ...defaultProfileTheme,
        sectionOrder: [
          "overview",
          "capabilities",
          "products",
          "evidence",
          "intent",
          "intent",
        ],
        hiddenSections: ["overview"],
      }),
    ).toThrow();
  });

  it("calculates contrast symmetrically", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21);
  });
});
