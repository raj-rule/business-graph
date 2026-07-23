import { z } from "zod";

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "Use a six-digit hex colour");

export const profileSectionSchema = z.enum([
  "overview",
  "capabilities",
  "products",
  "evidence",
  "intent",
  "company",
]);

export const profileThemeCapabilitySchema = z.enum([
  "profile.theme.manual_palette",
  "profile.theme.font_pair",
  "profile.layout.variants",
  "profile.layout.section_order",
  "profile.presentation.density",
  "profile.presentation.decorative",
  "profile.presentation.featured_content",
  "profile.presentation.motion",
  "profile.presentation.typography",
  "profile.presentation.card_geometry",
  "profile.presentation.media_treatment",
  "profile.layout.section_variants",
  "profile.layout.custom_sections",
  "profile.identity.contact",
]);

export type ProfileThemeCapability = z.infer<
  typeof profileThemeCapabilitySchema
>;

export const allProfileThemeCapabilities = profileThemeCapabilitySchema.options;

const allSections = profileSectionSchema.options;

export const profileSectionLayoutSchema = z.object({
  overview: z.enum(["SIGNAL", "SPLIT", "STATEMENT", "CONTACT_FORWARD"]),
  capabilities: z.enum(["THREADS", "MATRIX", "STACK", "RADAR", "BANDS"]),
  products: z.enum([
    "RAIL",
    "LEDGER",
    "FEATURE_STACK",
    "SPEC_GRID",
    "POSTER_WALL",
  ]),
  evidence: z.enum(["LEDGER", "TIMELINE", "PROOF_STACK", "METRIC_WALL"]),
  intent: z.enum(["OPENINGS", "BRIEF", "SIGNAL_CARD", "REQUEST_BOARD"]),
  company: z.enum(["RECORD", "FACTS", "NETWORK", "TIMELINE"]),
});

export type ProfileSectionLayouts = z.infer<typeof profileSectionLayoutSchema>;

export const profileThemeInputSchema = z
  .object({
    version: z.literal(1),
    paletteSource: z.enum(["AUTO", "MANUAL"]),
    palette: z.object({
      primary: hexColorSchema,
      secondary: hexColorSchema,
      accent: hexColorSchema,
      canvas: hexColorSchema,
      surface: hexColorSchema,
    }),
    fontPair: z.enum(["ARES_EDITORIAL", "INDUSTRIAL_SIGNAL", "SYSTEM_DEFAULT"]),
    heroLayout: z.enum(["SIGNAL", "EDITORIAL_SPLIT", "PRODUCT_STAGE"]),
    productLayout: z.enum(["RAIL", "CATALOGUE", "FEATURE_STACK"]),
    capabilityLayout: z.enum(["SPINE", "MATRIX"]),
    density: z.enum(["COMPACT", "BALANCED", "SPACIOUS"]),
    motion: z.enum(["OFF", "MILD", "EXPRESSIVE"]),
    decoration: z.enum(["NONE", "SIGNAL_GRID", "MATERIAL_FIELD"]),
    typographyScale: z.enum(["COMPACT", "STANDARD", "EXPRESSIVE"]),
    spacingRhythm: z.enum(["TIGHT", "RELAXED", "AIRY"]),
    cardShape: z.enum(["SHARP", "SOFT", "PILL"]),
    labelStyle: z.enum(["TECHNICAL", "EDITORIAL", "QUIET"]),
    contentAlign: z.enum(["LEFT", "CENTER"]),
    mediaTreatment: z.enum(["FRAME", "FULL_BLEED", "DIAGRAM"]),
    sectionLayouts: profileSectionLayoutSchema,
    sectionOrder: z.array(profileSectionSchema).length(allSections.length),
    hiddenSections: z.array(profileSectionSchema),
    featuredCapabilityId: z.string().trim().min(1).max(120).nullable(),
    featuredProductId: z.string().trim().min(1).max(120).nullable(),
  })
  .superRefine((theme, context) => {
    if (new Set(theme.sectionOrder).size !== theme.sectionOrder.length) {
      context.addIssue({
        code: "custom",
        path: ["sectionOrder"],
        message: "Every Commercial Profile section must appear exactly once",
      });
    }
    if (!allSections.every((section) => theme.sectionOrder.includes(section))) {
      context.addIssue({
        code: "custom",
        path: ["sectionOrder"],
        message: "The section order must contain every supported section",
      });
    }
    if (new Set(theme.hiddenSections).size !== theme.hiddenSections.length) {
      context.addIssue({
        code: "custom",
        path: ["hiddenSections"],
        message: "A section cannot be hidden more than once",
      });
    }
    if (theme.hiddenSections.includes("overview")) {
      context.addIssue({
        code: "custom",
        path: ["hiddenSections"],
        message: "The company overview is required",
      });
    }
  });

export type ProfileThemeInput = z.infer<typeof profileThemeInputSchema>;

export const defaultProfileTheme: ProfileThemeInput = {
  version: 1,
  paletteSource: "AUTO",
  palette: {
    primary: "#cb4d22",
    secondary: "#111827",
    accent: "#7a6458",
    canvas: "#f4eeea",
    surface: "#eae0d6",
  },
  fontPair: "SYSTEM_DEFAULT",
  heroLayout: "SIGNAL",
  productLayout: "RAIL",
  capabilityLayout: "SPINE",
  density: "BALANCED",
  motion: "MILD",
  decoration: "SIGNAL_GRID",
  typographyScale: "STANDARD",
  spacingRhythm: "RELAXED",
  cardShape: "SOFT",
  labelStyle: "TECHNICAL",
  contentAlign: "LEFT",
  mediaTreatment: "DIAGRAM",
  sectionLayouts: {
    overview: "SIGNAL",
    capabilities: "THREADS",
    products: "RAIL",
    evidence: "LEDGER",
    intent: "OPENINGS",
    company: "RECORD",
  },
  sectionOrder: [...allSections],
  hiddenSections: [],
  featuredCapabilityId: null,
  featuredProductId: null,
};

const premiumRequirements: Array<{
  capability: ProfileThemeCapability;
  isUsed(theme: ProfileThemeInput): boolean;
}> = [
  {
    capability: "profile.theme.manual_palette",
    isUsed: (theme) => theme.paletteSource === "MANUAL",
  },
  {
    capability: "profile.theme.font_pair",
    isUsed: (theme) => theme.fontPair !== "SYSTEM_DEFAULT",
  },
  {
    capability: "profile.layout.variants",
    isUsed: (theme) =>
      theme.heroLayout !== "SIGNAL" ||
      theme.productLayout !== "RAIL" ||
      theme.capabilityLayout !== "SPINE",
  },
  {
    capability: "profile.layout.section_order",
    isUsed: (theme) =>
      theme.hiddenSections.length > 0 ||
      theme.sectionOrder.some(
        (section, index) => section !== defaultProfileTheme.sectionOrder[index],
      ),
  },
  {
    capability: "profile.presentation.density",
    isUsed: (theme) => theme.density !== "BALANCED",
  },
  {
    capability: "profile.presentation.decorative",
    isUsed: (theme) => theme.decoration !== "SIGNAL_GRID",
  },
  {
    capability: "profile.presentation.featured_content",
    isUsed: (theme) =>
      Boolean(theme.featuredCapabilityId) || Boolean(theme.featuredProductId),
  },
  {
    capability: "profile.presentation.motion",
    isUsed: (theme) => theme.motion !== "MILD",
  },
  {
    capability: "profile.presentation.typography",
    isUsed: (theme) => theme.typographyScale !== "STANDARD",
  },
  {
    capability: "profile.presentation.card_geometry",
    isUsed: (theme) =>
      theme.cardShape !== "SOFT" || theme.spacingRhythm !== "RELAXED",
  },
  {
    capability: "profile.presentation.media_treatment",
    isUsed: (theme) => theme.mediaTreatment !== "DIAGRAM",
  },
  {
    capability: "profile.layout.section_variants",
    isUsed: (theme) =>
      Object.entries(theme.sectionLayouts).some(
        ([section, layout]) =>
          layout !==
          defaultProfileTheme.sectionLayouts[
            section as keyof ProfileSectionLayouts
          ],
      ),
  },
];

export class ProfileThemeCapabilityError extends Error {
  constructor(readonly missingCapabilities: ProfileThemeCapability[]) {
    super(
      `Missing Commercial Profile theme capabilities: ${missingCapabilities.join(", ")}`,
    );
    this.name = "ProfileThemeCapabilityError";
  }
}

export type CompiledProfileTheme = {
  input: ProfileThemeInput;
  cssVariables: Record<`--cp-${string}`, string>;
  contrast: {
    onBrand: number;
    actionOnCanvas: number;
    inkOnCanvas: number;
    inkOnSurface: number;
  };
  corrections: string[];
};

export function compileProfileTheme(
  unsafeInput: unknown,
  enabledCapabilities: ReadonlySet<ProfileThemeCapability> = new Set(),
): CompiledProfileTheme {
  const input = profileThemeInputSchema.parse(unsafeInput);
  const missingCapabilities = premiumRequirements
    .filter(
      ({ capability, isUsed }) =>
        isUsed(input) && !enabledCapabilities.has(capability),
    )
    .map(({ capability }) => capability);

  if (missingCapabilities.length > 0) {
    throw new ProfileThemeCapabilityError(missingCapabilities);
  }

  const corrections: string[] = [];
  const onBrand = bestTextColour(input.palette.primary);
  const ink = bestTextColour(input.palette.canvas);
  const surfaceInk = bestTextColour(input.palette.surface);
  const action = ensureContrast(
    input.palette.primary,
    input.palette.canvas,
    4.5,
  );

  if (action.toLowerCase() !== input.palette.primary.toLowerCase()) {
    corrections.push(
      "The action colour was adjusted to preserve text and control contrast on the company canvas.",
    );
  }
  if (ink !== "#111111") {
    corrections.push(
      "The canvas uses light foreground text because the selected company canvas is dark.",
    );
  }

  const muted = mixHex(ink, input.palette.canvas, 0.38);
  const line = mixHex(ink, input.palette.canvas, 0.82);
  const brandSoft = mixHex(input.palette.primary, input.palette.canvas, 0.82);

  return {
    input,
    cssVariables: {
      "--cp-brand": input.palette.primary.toLowerCase(),
      "--cp-brand-action": action,
      "--cp-on-brand": onBrand,
      "--cp-secondary": input.palette.secondary.toLowerCase(),
      "--cp-accent": input.palette.accent.toLowerCase(),
      "--cp-canvas": input.palette.canvas.toLowerCase(),
      "--cp-surface": input.palette.surface.toLowerCase(),
      "--cp-ink": ink,
      "--cp-surface-ink": surfaceInk,
      "--cp-muted": muted,
      "--cp-line": line,
      "--cp-brand-soft": brandSoft,
      "--cp-type-scale":
        input.typographyScale === "COMPACT"
          ? "0.92"
          : input.typographyScale === "EXPRESSIVE"
            ? "1.12"
            : "1",
      "--cp-section-space":
        input.spacingRhythm === "TIGHT"
          ? "0.78"
          : input.spacingRhythm === "AIRY"
            ? "1.28"
            : "1",
      "--cp-card-radius":
        input.cardShape === "SHARP"
          ? "2px"
          : input.cardShape === "PILL"
            ? "24px"
            : "12px",
      "--cp-content-align": input.contentAlign === "CENTER" ? "center" : "left",
      "--cp-label-opacity": input.labelStyle === "QUIET" ? "0.68" : "1",
    },
    contrast: {
      onBrand: contrastRatio(onBrand, input.palette.primary),
      actionOnCanvas: contrastRatio(action, input.palette.canvas),
      inkOnCanvas: contrastRatio(ink, input.palette.canvas),
      inkOnSurface: contrastRatio(surfaceInk, input.palette.surface),
    },
    corrections,
  };
}

export function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

function bestTextColour(background: string): "#111111" | "#ffffff" {
  return contrastRatio("#111111", background) >=
    contrastRatio("#ffffff", background)
    ? "#111111"
    : "#ffffff";
}

function ensureContrast(
  foreground: string,
  background: string,
  target: number,
): string {
  if (contrastRatio(foreground, background) >= target) {
    return foreground.toLowerCase();
  }

  const toward = bestTextColour(background);
  for (let amount = 0.05; amount <= 1; amount += 0.05) {
    const candidate = mixHex(foreground, toward, 1 - amount);
    if (contrastRatio(candidate, background) >= target) return candidate;
  }
  return toward;
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function mixHex(first: string, second: string, secondWeight: number): string {
  const firstRgb = hexToRgb(first);
  const secondRgb = hexToRgb(second);
  const channels = firstRgb.map((channel, index) =>
    Math.round(channel * (1 - secondWeight) + secondRgb[index] * secondWeight),
  );
  return rgbToHex(channels);
}

function hexToRgb(hex: string): [number, number, number] {
  const normalised = hex.replace("#", "");
  return [
    Number.parseInt(normalised.slice(0, 2), 16),
    Number.parseInt(normalised.slice(2, 4), 16),
    Number.parseInt(normalised.slice(4, 6), 16),
  ];
}

function rgbToHex(channels: number[]): string {
  return `#${channels
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}
