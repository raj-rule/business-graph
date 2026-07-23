"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";

import {
  defaultProfileTheme,
  profileThemeInputSchema,
  type ProfileThemeInput,
} from "@/modules/commercial-profile-theme/profile-theme";

type BuilderPane = "draft" | "customize";
type PreviewDevice = "desktop" | "phone";
type VisualDirection = "NIGHT_SHIFT" | "SUNRISE" | "ATLAS";
type Narrative = "NARRATIVE" | "PROOF_FIRST" | "OPPORTUNITY_FIRST";
type DraftState = "READY" | "COMPOSING" | "COMPOSED";

type ProfileDraft = {
  name: string;
  eyebrow: string;
  statement: string;
  summary: string;
  accent: string;
  direction: VisualDirection;
  narrative: Narrative;
  density: "COMPACT" | "STANDARD" | "EXPANSIVE";
  media: "CINEMATIC" | "EDITORIAL" | "TECHNICAL";
  showMap: boolean;
  showPortfolio: boolean;
  showEvidence: boolean;
  motion: boolean;
};

const initialDraft: ProfileDraft = {
  name: "Waaree Energies",
  eyebrow: "Mumbai · Integrated clean-energy platform",
  statement: "From a solar cell to the energy system around it.",
  summary:
    "A source-linked commercial draft for buyers, EPC partners and energy-transition teams evaluating manufacturing depth, delivery reach and storage readiness.",
  accent: "#7ff1b2",
  direction: "NIGHT_SHIFT",
  narrative: "NARRATIVE",
  density: "COMPACT",
  media: "CINEMATIC",
  showMap: true,
  showPortfolio: true,
  showEvidence: true,
  motion: true,
};

const directions: Array<{
  value: VisualDirection;
  label: string;
  description: string;
}> = [
  {
    value: "NIGHT_SHIFT",
    label: "Night shift",
    description: "Cinematic industrial scale and technical contrast.",
  },
  {
    value: "SUNRISE",
    label: "Sunrise",
    description: "Warm, optimistic and deployment-led.",
  },
  {
    value: "ATLAS",
    label: "Atlas",
    description: "Editorial, data-led and investor-grade.",
  },
];

const facts = [
  { value: "21.15", unit: "GW", label: "module capacity" },
  { value: "5.4", unit: "GW", label: "cell capacity" },
  { value: "7.5+", unit: "GW", label: "EPC portfolio" },
  { value: "20+", unit: "markets", label: "country presence" },
];

const sourceRows = [
  {
    claim: "21.15 GW solar module capacity",
    source: "Company profile",
    date: "2026",
  },
  {
    claim: "5.4 GW cell manufacturing capacity",
    source: "FY25 annual report",
    date: "FY 2024–25",
  },
  {
    claim: "BESS container facility commenced",
    source: "Company release",
    date: "16 Jul 2026",
  },
];

const sections = [
  ["about", "Brief"],
  ["system", "System"],
  ["proof", "Proof"],
  ["portfolio", "Portfolio"],
  ["opportunity", "Openings"],
  ["record", "Record"],
] as const;

const profiles = {
  NIGHT_SHIFT: {
    background: "#091119",
    surface: "#102031",
    ink: "#ebf6fa",
    muted: "#9db0bd",
    line: "rgb(230 245 255 / 14%)",
    hero: "rgb(4 12 22 / 92%) 0%, rgb(4 12 22 / 62%) 42%, rgb(4 12 22 / 22%) 72%, rgb(4 12 22 / 48%) 100%",
  },
  SUNRISE: {
    background: "#f5ecde",
    surface: "#e9d8be",
    ink: "#1e2431",
    muted: "#635f63",
    line: "rgb(51 40 32 / 16%)",
    hero: "rgb(44 27 10 / 88%) 0%, rgb(44 27 10 / 58%) 45%, rgb(44 27 10 / 18%) 75%, rgb(44 27 10 / 42%) 100%",
  },
  ATLAS: {
    background: "#e8efe9",
    surface: "#d6e5dd",
    ink: "#102019",
    muted: "#52645a",
    line: "rgb(12 39 28 / 15%)",
    hero: "rgb(10 34 25 / 86%) 0%, rgb(10 34 25 / 55%) 46%, rgb(10 34 25 / 16%) 76%, rgb(10 34 25 / 42%) 100%",
  },
} as const;

const densityClasses = {
  COMPACT: "py-10 md:py-14",
  STANDARD: "py-14 md:py-24",
  EXPANSIVE: "py-20 md:py-32",
} as const;

function toTheme(draft: ProfileDraft): ProfileThemeInput {
  return {
    ...defaultProfileTheme,
    paletteSource: "MANUAL",
    palette: {
      primary: draft.accent,
      secondary:
        draft.direction === "SUNRISE"
          ? "#3d2817"
          : draft.direction === "ATLAS"
            ? "#123326"
            : "#102a43",
      accent: draft.accent,
      canvas:
        draft.direction === "SUNRISE"
          ? "#f5ecde"
          : draft.direction === "ATLAS"
            ? "#e8efe9"
            : "#091119",
      surface:
        draft.direction === "SUNRISE"
          ? "#e9d8be"
          : draft.direction === "ATLAS"
            ? "#d6e5dd"
            : "#102031",
    },
    fontPair:
      draft.direction === "ATLAS" ? "ARES_EDITORIAL" : "INDUSTRIAL_SIGNAL",
    heroLayout:
      draft.direction === "SUNRISE"
        ? "EDITORIAL_SPLIT"
        : draft.direction === "ATLAS"
          ? "PRODUCT_STAGE"
          : "SIGNAL",
    productLayout:
      draft.narrative === "PROOF_FIRST" ? "CATALOGUE" : "FEATURE_STACK",
    capabilityLayout: draft.showMap ? "MATRIX" : "SPINE",
    density:
      draft.density === "EXPANSIVE"
        ? "SPACIOUS"
        : draft.density === "STANDARD"
          ? "BALANCED"
          : "COMPACT",
    motion: draft.motion ? "MILD" : "OFF",
    decoration: draft.media === "TECHNICAL" ? "SIGNAL_GRID" : "MATERIAL_FIELD",
    typographyScale: draft.density === "EXPANSIVE" ? "EXPRESSIVE" : "STANDARD",
    spacingRhythm:
      draft.density === "EXPANSIVE"
        ? "AIRY"
        : draft.density === "COMPACT"
          ? "TIGHT"
          : "RELAXED",
    cardShape: draft.direction === "ATLAS" ? "SHARP" : "SOFT",
    labelStyle: draft.direction === "ATLAS" ? "EDITORIAL" : "TECHNICAL",
    contentAlign: "LEFT",
    mediaTreatment:
      draft.media === "CINEMATIC"
        ? "FULL_BLEED"
        : draft.media === "EDITORIAL"
          ? "FRAME"
          : "DIAGRAM",
    sectionLayouts: {
      overview: "STATEMENT",
      capabilities: draft.showMap ? "MATRIX" : "THREADS",
      products: "POSTER_WALL",
      evidence: "METRIC_WALL",
      intent: "BRIEF",
      company: "NETWORK",
    },
    sectionOrder:
      draft.narrative === "PROOF_FIRST"
        ? [
            "overview",
            "evidence",
            "capabilities",
            "products",
            "intent",
            "company",
          ]
        : draft.narrative === "OPPORTUNITY_FIRST"
          ? [
              "overview",
              "intent",
              "capabilities",
              "products",
              "evidence",
              "company",
            ]
          : [
              "overview",
              "capabilities",
              "evidence",
              "products",
              "intent",
              "company",
            ],
    hiddenSections: [
      ...(draft.showEvidence ? [] : ["evidence" as const]),
      ...(draft.showPortfolio ? [] : ["products" as const]),
    ],
    featuredCapabilityId: "integrated-solar-manufacturing",
    featuredProductId: "n-type-topcon-solar-modules",
  };
}

function fromTheme(theme: ProfileThemeInput): Partial<ProfileDraft> {
  return {
    accent: theme.palette.primary,
    direction:
      theme.heroLayout === "EDITORIAL_SPLIT"
        ? "SUNRISE"
        : theme.heroLayout === "PRODUCT_STAGE"
          ? "ATLAS"
          : "NIGHT_SHIFT",
    density:
      theme.density === "SPACIOUS"
        ? "EXPANSIVE"
        : theme.density === "BALANCED"
          ? "STANDARD"
          : "COMPACT",
    media:
      theme.mediaTreatment === "FULL_BLEED"
        ? "CINEMATIC"
        : theme.mediaTreatment === "FRAME"
          ? "EDITORIAL"
          : "TECHNICAL",
    motion: theme.motion !== "OFF",
    showMap: !theme.hiddenSections.includes("capabilities"),
    showPortfolio: !theme.hiddenSections.includes("products"),
    showEvidence: !theme.hiddenSections.includes("evidence"),
  };
}

export function ProfileForge({
  initialPane = "draft",
  previewOnly = false,
  businessId,
}: {
  initialPane?: BuilderPane;
  previewOnly?: boolean;
  businessId?: string;
}) {
  const [pane, setPane] = useState<BuilderPane>(initialPane);
  const [device, setDevice] = useState<PreviewDevice>("desktop");
  const [draft, setDraft] = useState(initialDraft);
  const [draftState, setDraftState] = useState<DraftState>("READY");
  const [activeSection, setActiveSection] = useState("about");
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [prompt, setPrompt] = useState(
    "Build a media-rich commercial profile from Waaree public sources. Lead with solar manufacturing, EPC, storage and green hydrogen.",
  );

  useEffect(() => {
    if (!businessId) return;
    let active = true;
    void fetch(`/api/businesses/${businessId}/passport/theme`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load the saved theme");
        return response.json();
      })
      .then((payload: unknown) => {
        const value = payload as {
          theme?: unknown;
          identity?: { companyName?: string; summary?: string };
        };
        const parsed = profileThemeInputSchema.safeParse(value.theme);
        if (!active) return;
        if (parsed.success) {
          setDraft((current) => ({
            ...current,
            ...fromTheme(parsed.data),
            ...(value.identity?.companyName
              ? { name: value.identity.companyName }
              : {}),
            ...(value.identity?.summary
              ? { summary: value.identity.summary }
              : {}),
          }));
          setSaveStatus("Private presentation draft loaded.");
        }
      })
      .catch(() => {
        if (active)
          setSaveStatus(
            "Preview available; saved presentation could not be loaded.",
          );
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              second.intersectionRatio - first.intersectionRatio,
          )[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { threshold: [0.25, 0.55] },
    );
    sections.forEach(([id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [draft.showEvidence, draft.showMap, draft.showPortfolio]);

  const completeness = useMemo(() => {
    const layers = [
      draft.showMap,
      draft.showPortfolio,
      draft.showEvidence,
    ].filter(Boolean).length;
    return Math.min(96, 81 + layers * 5);
  }, [draft.showEvidence, draft.showMap, draft.showPortfolio]);

  function updateDraft(patch: Partial<ProfileDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function composeDraft() {
    setDraftState("COMPOSING");
    window.setTimeout(() => {
      updateDraft({
        direction: prompt.toLowerCase().includes("invest")
          ? "ATLAS"
          : prompt.toLowerCase().includes("storage")
            ? "SUNRISE"
            : "NIGHT_SHIFT",
        showMap: true,
        showPortfolio: true,
        showEvidence: true,
      });
      setDraftState("COMPOSED");
    }, 850);
  }

  async function savePresentation() {
    if (!businessId) return;
    setSaving(true);
    setSaveStatus("");
    try {
      const response = await fetch(
        `/api/businesses/${businessId}/passport/theme`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toTheme(draft)),
        },
      );
      const result = (await response.json()) as { error?: string };
      setSaveStatus(
        response.ok
          ? "Visual direction saved to the private Commercial Profile draft."
          : (result.error ?? "The visual direction could not be saved."),
      );
    } catch {
      setSaveStatus("The visual direction could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const stageClass =
    device === "phone"
      ? "mx-auto w-[min(430px,calc(100%-24px))]"
      : "mx-auto w-[min(1480px,calc(100%-40px))]";
  const shellClass =
    "mx-auto w-[min(1480px,calc(100%-40px))] max-sm:w-[min(430px,calc(100%-20px))]";

  return (
    <main className="min-h-screen overflow-x-clip bg-[#081018] text-[#eaf2f7] [background:radial-gradient(circle_at_86%_-12%,rgb(63_125_255_/_20%),transparent_28rem),radial-gradient(circle_at_10%_22%,rgb(31_241_169_/_8%),transparent_36rem),#081018]">
      <header
        className={`${shellClass} grid min-h-[62px] grid-cols-[1fr_auto_1fr] items-center gap-6 border-b border-white/10 max-sm:min-h-14 max-sm:grid-cols-[1fr_auto] max-sm:gap-2`}
      >
        <a
          className="inline-flex w-fit items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#eaf2f7] max-sm:text-[9px]"
          href="#about"
        >
          <span className="grid size-[22px] place-items-center rounded-full border border-current font-['Bricolage_Grotesque_Variable'] text-xs max-sm:size-[19px] max-sm:text-[10px]">
            B
          </span>
          Business Graph
        </a>
        <div className="flex items-center gap-2 text-[10px] text-[#9eb0bd] max-sm:hidden">
          <span className="size-[7px] rounded-full bg-[#7ff1b2] shadow-[0_0_0_4px_rgb(127_241_178_/_12%)]" />
          Private draft · sources linked · owner approval required
        </div>
        <div className="flex justify-end gap-1">
          <button
            aria-pressed={pane === "draft"}
            className="min-h-[34px] rounded-full border border-transparent px-3 text-[11px] font-bold text-[#9eb0bd] aria-pressed:border-white/15 aria-pressed:bg-white/10 aria-pressed:text-[#eaf2f7] max-sm:min-h-[29px] max-sm:px-2 max-sm:text-[9px]"
            onClick={() => setPane("draft")}
            type="button"
          >
            Profile
          </button>
          <button
            aria-pressed={pane === "customize"}
            className="min-h-[34px] rounded-full border border-transparent px-3 text-[11px] font-bold text-[#9eb0bd] aria-pressed:border-white/15 aria-pressed:bg-white/10 aria-pressed:text-[#eaf2f7] max-sm:min-h-[29px] max-sm:px-2 max-sm:text-[9px]"
            onClick={() => setPane("customize")}
            type="button"
          >
            Build & customize
          </button>
        </div>
      </header>

      <section
        className={`${shellClass} grid grid-cols-[minmax(0,1fr)_minmax(260px,.32fr)] gap-[clamp(30px,7vw,120px)] pb-8 pt-[clamp(38px,6vw,88px)] max-md:grid-cols-1 max-md:gap-6 max-sm:pb-6 max-sm:pt-8`}
      >
        <div>
          <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#7ff1b2]">
            {previewOnly
              ? "Private draft preview"
              : "Generative Commercial Profile"}
          </p>
          <h1 className="mt-3 max-w-[970px] font-['Bricolage_Grotesque_Variable'] text-[clamp(38px,5.4vw,80px)] font-[560] tracking-[-.065em] leading-[.9] max-sm:text-[clamp(34px,11vw,48px)]">
            Give every company its own operating system for trust.
          </h1>
        </div>
        <div className="self-end border-l border-white/10 py-1.5 pl-5 max-sm:pl-3">
          <span className="block text-[10px] uppercase text-[#9eb0bd]">
            Not a themed website
          </span>
          <strong className="mt-2 block text-sm font-[550] leading-[1.42] max-sm:text-xs">
            Story, media, proof and next-step adapt to the company — not to a
            fixed page shell.
          </strong>
        </div>
      </section>

      {pane === "customize" ? (
        <Builder
          businessId={businessId}
          completeness={completeness}
          draft={draft}
          draftState={draftState}
          onCompose={composeDraft}
          onSave={() => void savePresentation()}
          onUpdate={updateDraft}
          prompt={prompt}
          saveStatus={saveStatus}
          saving={saving}
          setPrompt={setPrompt}
        />
      ) : null}

      <section
        className={`${shellClass} mt-6 mb-3 flex items-center justify-between gap-5 max-sm:mt-[18px] max-sm:items-start`}
        aria-label="Preview controls"
      >
        <div className="flex items-baseline gap-2.5 max-sm:flex-col max-sm:items-start max-sm:gap-1">
          <span className="text-[10px] uppercase text-[#9eb0bd]">
            Live profile projection
          </span>
          <strong className="font-['Bricolage_Grotesque_Variable'] text-lg font-[560]">
            {draft.name}
          </strong>
        </div>
        <div
          className="flex rounded-full border border-white/10 p-[3px]"
          role="group"
          aria-label="Preview device"
        >
          <button
            aria-pressed={device === "desktop"}
            className="min-h-[34px] rounded-full border border-transparent px-3 text-[11px] font-bold text-[#9eb0bd] aria-pressed:border-white/15 aria-pressed:bg-white/10 aria-pressed:text-[#eaf2f7] max-sm:min-h-[30px] max-sm:px-2 max-sm:text-[9px]"
            onClick={() => setDevice("desktop")}
            type="button"
          >
            Desktop
          </button>
          <button
            aria-pressed={device === "phone"}
            className="min-h-[34px] rounded-full border border-transparent px-3 text-[11px] font-bold text-[#9eb0bd] aria-pressed:border-white/15 aria-pressed:bg-white/10 aria-pressed:text-[#eaf2f7] max-sm:min-h-[30px] max-sm:px-2 max-sm:text-[9px]"
            onClick={() => setDevice("phone")}
            type="button"
          >
            Phone
          </button>
        </div>
      </section>

      <ProfileCanvas
        activeSection={activeSection}
        className={stageClass}
        device={device}
        draft={draft}
        onNavigate={scrollToSection}
      />
    </main>
  );
}

function Builder({
  draft,
  prompt,
  draftState,
  completeness,
  businessId,
  saving,
  saveStatus,
  setPrompt,
  onCompose,
  onUpdate,
  onSave,
}: {
  draft: ProfileDraft;
  prompt: string;
  draftState: DraftState;
  completeness: number;
  businessId?: string;
  saving: boolean;
  saveStatus: string;
  setPrompt(value: string): void;
  onCompose(): void;
  onUpdate(patch: Partial<ProfileDraft>): void;
  onSave(): void;
}) {
  const panel =
    "grid content-start gap-3.5 border border-white/10 bg-[#030a10]/45 p-[18px]";
  return (
    <section
      className="mx-auto grid w-[min(1480px,calc(100%-40px))] gap-[22px] border border-white/10 bg-[linear-gradient(135deg,rgb(112_255_194_/_8%),rgb(255_255_255_/_2%))] p-[clamp(20px,3.5vw,48px)] max-sm:w-[min(430px,calc(100%-20px))] max-sm:gap-4 max-sm:p-3.5"
      aria-label="Profile draft builder"
    >
      <div className="grid grid-cols-[minmax(0,.86fr)_minmax(300px,.56fr)] items-end gap-9 max-md:grid-cols-1 max-md:gap-4">
        <div>
          <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#7ff1b2]">
            Draft command
          </p>
          <h2 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[clamp(30px,3.5vw,52px)] font-[550] tracking-[-.045em] leading-[.95]">
            Compose a complete profile, then direct it.
          </h2>
        </div>
        <p className="mb-1 max-w-[510px] text-[13px] leading-[1.55] text-[#9eb0bd]">
          The generator starts from approved sources and produces the full
          commercial story: proposition, media plan, proof map, applications,
          opening and company record.
        </p>
      </div>

      <label className="grid gap-2 rounded-[18px] border border-[#7ff1b2]/45 bg-[#0d1b26] p-4 shadow-[0_18px_52px_rgb(0_0_0_/_20%)]">
        <span className="text-[10px] font-extrabold uppercase tracking-[.1em] text-[#9eb0bd]">
          What should this profile make obvious?
        </span>
        <textarea
          aria-label="Profile generation prompt"
          className="min-h-[86px] w-full resize-y border-0 border-b border-white/15 bg-transparent py-1.5 text-[13px] text-[#eaf2f7] outline-none"
          onChange={(event) => setPrompt(event.target.value)}
          value={prompt}
        />
        <div className="flex items-center justify-between gap-[18px] max-sm:flex-col max-sm:items-start">
          <small className="text-[11px] leading-[1.35] text-[#9eb0bd]">
            {draftState === "COMPOSING"
              ? "Composing story, visual direction and source-linked evidence…"
              : draftState === "COMPOSED"
                ? "Complete draft composed from connected sources. Review before publishing."
                : "No raw website copy. The draft is composed around commercial decisions."}
          </small>
          <div className="flex gap-2 max-sm:w-full max-sm:flex-col">
            <button
              className="min-h-[38px] rounded-full bg-[#7ff1b2] px-4 text-[11px] font-extrabold text-[#0a1715] disabled:bg-[#3b6f5a] disabled:text-[#d6eee3] max-sm:w-full"
              disabled={draftState === "COMPOSING"}
              onClick={onCompose}
              type="button"
            >
              {draftState === "COMPOSING"
                ? "Composing draft…"
                : "Generate complete draft"}
            </button>
            {businessId ? (
              <button
                className="min-h-[38px] rounded-full border border-white/20 px-4 text-[11px] font-extrabold text-[#eaf2f7] max-sm:w-full"
                disabled={saving}
                onClick={onSave}
                type="button"
              >
                {saving ? "Saving visual direction…" : "Save visual draft"}
              </button>
            ) : null}
          </div>
        </div>
      </label>
      {saveStatus ? (
        <p aria-live="polite" className="m-0 text-xs text-[#9eb0bd]">
          {saveStatus}
        </p>
      ) : null}

      <div className="grid grid-cols-3 border-y border-white/10 max-sm:grid-cols-1">
        <BuilderStat
          label="Draft coverage"
          value={`${completeness}%`}
          note="8 decision layers present"
        />
        <BuilderStat
          label="Source posture"
          value="Linked"
          note="Public facts stay distinct from draft intent"
        />
        <BuilderStat
          label="Media plan"
          value="5 slots"
          note="Hero, diagram, data, applications and proof"
          last
        />
      </div>

      <div className="grid grid-cols-3 gap-3.5 max-md:grid-cols-2 max-sm:grid-cols-1">
        <section className={panel}>
          <Heading
            eyebrow="Identity & story"
            title="Make the proposition ownable."
          />
          <Field
            label="Company name"
            onChange={(name) => onUpdate({ name })}
            value={draft.name}
          />
          <Field
            label="Identity line"
            onChange={(eyebrow) => onUpdate({ eyebrow })}
            value={draft.eyebrow}
          />
          <label className="grid gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-[.1em] text-[#9eb0bd]">
              Hero statement
            </span>
            <textarea
              className="min-h-[74px] w-full resize-y border-0 border-b border-white/15 bg-transparent py-1.5 text-[13px] text-[#eaf2f7] outline-none"
              onChange={(event) => onUpdate({ statement: event.target.value })}
              value={draft.statement}
            />
          </label>
          <SelectField
            label="Narrative order"
            onChange={(narrative) =>
              onUpdate({ narrative: narrative as Narrative })
            }
            options={[
              ["NARRATIVE", "Context → system → proof"],
              ["PROOF_FIRST", "Proof before proposition"],
              ["OPPORTUNITY_FIRST", "Lead with what is open now"],
            ]}
            value={draft.narrative}
          />
        </section>

        <section className={panel}>
          <Heading
            eyebrow="Visual direction"
            title="Give it a real art direction."
          />
          <div className="grid gap-2">
            {directions.map((direction) => (
              <button
                aria-pressed={draft.direction === direction.value}
                className="grid gap-1 border border-white/10 bg-transparent p-3 text-left aria-pressed:border-[#7ff1b2] aria-pressed:bg-[#7ff1b2]/10"
                key={direction.value}
                onClick={() => onUpdate({ direction: direction.value })}
                type="button"
              >
                <strong className="text-xs">{direction.label}</strong>
                <small className="text-[11px] leading-[1.42] text-[#9eb0bd]">
                  {direction.description}
                </small>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3">
            <label className="grid gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[.1em] text-[#9eb0bd]">
                Signal color
              </span>
              <input
                aria-label="Signal color"
                className="h-8 w-full border border-white/10 bg-transparent p-0.5"
                onChange={(event) => onUpdate({ accent: event.target.value })}
                type="color"
                value={draft.accent}
              />
            </label>
            <SelectField
              label="Profile density"
              onChange={(density) =>
                onUpdate({ density: density as ProfileDraft["density"] })
              }
              options={[
                ["COMPACT", "Compact"],
                ["STANDARD", "Standard"],
                ["EXPANSIVE", "Editorial"],
              ]}
              value={draft.density}
            />
          </div>
          <SelectField
            label="Media language"
            onChange={(media) =>
              onUpdate({ media: media as ProfileDraft["media"] })
            }
            options={[
              ["CINEMATIC", "Cinematic"],
              ["EDITORIAL", "Editorial"],
              ["TECHNICAL", "Technical"],
            ]}
            value={draft.media}
          />
        </section>

        <section className={`${panel} max-md:col-span-2 max-sm:col-auto`}>
          <Heading
            eyebrow="Content freedom"
            title="Choose the layers this company needs."
          />
          <Toggle
            checked={draft.showMap}
            description="Show the operating-system infographic"
            label="System map"
            onChange={(showMap) => onUpdate({ showMap })}
          />
          <Toggle
            checked={draft.showPortfolio}
            description="Show applications and delivery contexts"
            label="Application portfolio"
            onChange={(showPortfolio) => onUpdate({ showPortfolio })}
          />
          <Toggle
            checked={draft.showEvidence}
            description="Show freshness, source and status for major claims"
            label="Source evidence"
            onChange={(showEvidence) => onUpdate({ showEvidence })}
          />
          <Toggle
            checked={draft.motion}
            description="Allow restrained motion in the story canvas"
            label="Motion details"
            onChange={(motion) => onUpdate({ motion })}
          />
          <p className="m-1 mt-2 text-[11px] leading-[1.42] text-[#9eb0bd]">
            Layout and media can change freely. Provenance, visibility and owner
            approval stay protected.
          </p>
        </section>
      </div>
    </section>
  );
}

function ProfileCanvas({
  draft,
  activeSection,
  onNavigate,
  className,
  device,
}: {
  draft: ProfileDraft;
  activeSection: string;
  onNavigate(id: string): void;
  className: string;
  device: PreviewDevice;
}) {
  const profile = profiles[draft.direction];
  const profileStyle = {
    "--profile-accent": draft.accent,
    "--profile-bg": profile.background,
    "--profile-surface": profile.surface,
    "--profile-ink": profile.ink,
    "--profile-muted": profile.muted,
    "--profile-line": profile.line,
  } as CSSProperties;
  const heroOverlay = `linear-gradient(90deg, ${profile.hero}), linear-gradient(0deg, ${draft.direction === "NIGHT_SHIFT" ? "rgb(4 12 22 / 70%)" : "rgb(44 27 10 / 62%)"}, transparent 62%)`;
  const heroClass =
    draft.direction === "SUNRISE"
      ? "md:min-h-[min(650px,62vw)] md:items-start md:pt-[clamp(78px,9vw,138px)]"
      : draft.direction === "ATLAS"
        ? "md:min-h-[min(610px,56vw)]"
        : "";
  const contentClass =
    draft.direction === "SUNRISE"
      ? "md:ml-auto md:max-w-[56%] md:text-right"
      : draft.direction === "ATLAS"
        ? "md:max-w-[76%]"
        : "md:max-w-[68%]";
  const tagClass = draft.direction === "SUNRISE" ? "md:justify-end" : "";
  const proofClass =
    draft.direction === "SUNRISE"
      ? "md:right-auto md:left-[clamp(88px,11vw,164px)]"
      : "";
  const sectionPadding = densityClasses[draft.density];
  const order = (
    key:
      | "brief"
      | "system"
      | "proof"
      | "portfolio"
      | "opportunity"
      | "evidence"
      | "record",
  ) => {
    if (draft.narrative === "PROOF_FIRST")
      return {
        proof: 1,
        brief: 2,
        system: 3,
        portfolio: 4,
        opportunity: 5,
        evidence: 6,
        record: 7,
      }[key];
    if (draft.narrative === "OPPORTUNITY_FIRST")
      return {
        opportunity: 1,
        brief: 2,
        system: 3,
        proof: 4,
        portfolio: 5,
        evidence: 6,
        record: 7,
      }[key];
    return {
      brief: 1,
      system: 2,
      proof: 3,
      portfolio: 4,
      opportunity: 5,
      evidence: 6,
      record: 7,
    }[key];
  };
  const mediaFilter =
    draft.media === "EDITORIAL"
      ? "grayscale(0.3) sepia(0.16) contrast(0.95)"
      : draft.media === "TECHNICAL"
        ? "grayscale(0.65) contrast(1.25) brightness(0.73)"
        : "saturate(0.84) contrast(1.08)";
  const sidePadding =
    "px-5 pl-[58px] md:px-[clamp(28px,7vw,112px)] md:pl-[clamp(88px,11vw,164px)]";

  return (
    <div
      className={`${className} transition-[width] duration-300`}
      data-device={device}
    >
      <article
        className="relative overflow-hidden border border-white/10 bg-[var(--profile-bg)] text-[var(--profile-ink)] shadow-[0_32px_100px_rgb(0_0_0_/_36%)]"
        data-density={draft.density}
        data-direction={draft.direction}
        data-media={draft.media}
        data-motion={draft.motion || undefined}
        data-narrative={draft.narrative}
        data-profile-root
        style={profileStyle}
      >
        <ProfileTimeline
          activeSection={activeSection}
          onNavigate={onNavigate}
        />
        <header className="relative z-10 flex min-h-12 items-center justify-between gap-3 border-b border-[var(--profile-line)] px-3 pl-[58px] text-[9px] font-bold uppercase tracking-[.07em] text-[var(--profile-muted)] md:px-7 md:pl-[74px] max-sm:min-h-10 max-sm:text-[7px]">
          <span>Business Graph / Commercial Profile</span>
          <span className="max-sm:hidden">
            Waaree draft 001 · private source-linked projection
          </span>
        </header>

        <section
          className={`relative grid min-h-[min(730px,72vw)] items-end overflow-hidden border-b border-[var(--profile-line)] py-[clamp(34px,5vw,74px)] pr-[clamp(30px,7vw,112px)] pl-[clamp(88px,11vw,164px)] max-sm:min-h-[560px] max-sm:px-6 max-sm:pb-8 max-sm:pl-16 max-sm:pt-[108px] ${heroClass}`}
          id="about"
        >
          <Image
            alt="Solar manufacturing and solar farm at dusk"
            className="object-cover max-sm:object-[66%_center]"
            fill
            priority
            sizes="(max-width: 700px) 100vw, 1400px"
            src="/profile-media/waaree-energy-hero-v1.png"
            style={{ filter: mediaFilter }}
            unoptimized
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: heroOverlay }}
          />
          <div
            aria-hidden="true"
            className={`absolute left-[30%] top-[-20%] z-[1] w-[44%] aspect-square rounded-full bg-[var(--profile-accent)] opacity-30 blur-[70px] ${draft.motion ? "animate-pulse" : ""}`}
          />
          <div
            className={`relative z-[2] grid max-w-full gap-3 ${contentClass}`}
          >
            <p className="m-0 text-[10px] font-bold uppercase tracking-[.12em] text-[var(--profile-accent)]">
              {draft.eyebrow}
            </p>
            <h2 className="m-0 font-['Bricolage_Grotesque_Variable'] text-[clamp(54px,7.5vw,122px)] font-[550] tracking-[-.08em] leading-[.82] max-sm:text-[clamp(44px,15vw,64px)]">
              {draft.name}
            </h2>
            <strong className="max-w-[680px] font-['Bricolage_Grotesque_Variable'] text-[clamp(22px,2.6vw,42px)] font-[530] tracking-[-.04em] leading-[.96] max-sm:text-[25px]">
              {draft.statement}
            </strong>
            <span className="max-w-[590px] text-[13px] leading-[1.52] text-white/75 max-sm:text-xs">
              {draft.summary}
            </span>
            <div className={`mt-1.5 flex flex-wrap gap-1.5 ${tagClass}`}>
              {[
                "Solar manufacturing",
                "Utility & C&I EPC",
                "Storage & hydrogen",
              ].map((tag) => (
                <span
                  className="border border-white/25 bg-[#030b11]/20 px-2 py-1.5 text-[10px] text-white/90 max-sm:text-[8px]"
                  key={tag}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div
            className={`absolute right-[clamp(28px,5vw,86px)] bottom-[clamp(34px,5vw,78px)] z-[2] grid w-[min(260px,25%)] gap-2 border-t border-white/35 pt-3 max-sm:right-6 max-sm:bottom-7 max-sm:w-[calc(100%-88px)] ${proofClass}`}
          >
            <span className="text-[10px] font-bold uppercase tracking-[.12em] text-[var(--profile-accent)]">
              Source-linked operating signal
            </span>
            <strong className="text-[15px] leading-[1.18]">
              Manufacture → deploy → firm → decarbonise
            </strong>
            <small className="text-[10px] leading-[1.35] text-white/70">
              Built from public sources; owner approval remains required.
            </small>
          </div>
        </section>

        <div className="flex flex-col">
          <section
            className={`order-[var(--story-order)] ml-0 grid grid-cols-[.28fr_1fr_.34fr] items-start gap-[clamp(22px,4vw,70px)] border-b border-[var(--profile-line)] ${sectionPadding} ${sidePadding} max-md:grid-cols-1 max-md:gap-6`}
            data-key="brief"
            style={{ "--story-order": order("brief") } as CSSProperties}
          >
            <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
              01 / Commercial context
            </p>
            <div>
              <h3 className="m-0 font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
                Make the next energy decision with the system in view.
              </h3>
              <p className="mt-4 text-[13px] leading-[1.55] text-[var(--profile-muted)]">
                This profile replaces a generic services list with the exact
                signals a buyer or partner needs: factory depth, delivery
                capability, operating context, proof and a defined next step.
              </p>
            </div>
            <aside className="grid gap-2 border-l border-[var(--profile-line)] pl-[18px] max-md:border-l-0 max-md:border-t max-md:pt-3.5 max-md:pl-0">
              <span className="text-[10px] uppercase text-[var(--profile-muted)]">
                Best for
              </span>
              <strong className="text-sm leading-[1.3]">
                Utility developers · C&I buyers · EPC partners
              </strong>
            </aside>
          </section>

          {draft.showMap ? (
            <SystemMap
              className={`${sectionPadding} ${sidePadding}`}
              direction={draft.direction}
              motion={draft.motion}
              order={order("system")}
            />
          ) : null}

          <section
            className={`order-[var(--story-order)] ml-0 border-b border-[var(--profile-line)] bg-[var(--profile-surface)] ${sectionPadding} ${sidePadding}`}
            data-key="proof"
            id="proof"
            style={{ "--story-order": order("proof") } as CSSProperties}
          >
            <div className="grid grid-cols-[minmax(0,.78fr)_1fr] gap-12 max-md:grid-cols-1 max-md:gap-2.5">
              <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
                03 / Scale with a source
              </p>
              <h3 className="m-0 max-w-[760px] font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
                Proof should look like evidence, not a boast.
              </h3>
            </div>
            <div className="mt-[clamp(28px,5vw,72px)] grid grid-cols-[1.1fr_.8fr_1.35fr_.85fr] border-y border-[var(--profile-line)] max-sm:grid-cols-2 max-sm:mt-7">
              {facts.map((fact, index) => (
                <div
                  className={`grid min-h-[164px] content-between border-r border-[var(--profile-line)] p-[18px] last:border-r-0 max-sm:min-h-[114px] max-sm:p-3 max-sm:even:border-r-0 max-sm:[&:nth-child(-n+2)]:border-b ${index === 1 ? "bg-[color-mix(in_srgb,var(--profile-accent)_10%,transparent)]" : index === 2 ? "bg-[color-mix(in_srgb,var(--profile-accent)_17%,transparent)]" : ""}`}
                  key={fact.label}
                >
                  <strong className="font-['Bricolage_Grotesque_Variable'] text-[clamp(38px,5vw,72px)] font-[540] tracking-[-.08em] leading-[.8] max-sm:text-[40px]">
                    {fact.value}
                    <em className="ml-1 text-[.28em] not-italic tracking-[-.03em] text-[var(--profile-accent)]">
                      {fact.unit}
                    </em>
                  </strong>
                  <span className="text-[11px] text-[var(--profile-muted)]">
                    {fact.label}
                  </span>
                </div>
              ))}
            </div>
            {draft.showEvidence ? (
              <div className="flex items-center justify-between gap-5 border-b border-[var(--profile-line)] py-3 max-sm:flex-col max-sm:items-start max-sm:gap-2">
                <span className="text-[9px] font-extrabold uppercase tracking-[.1em] text-[var(--profile-muted)]">
                  Evidence layer
                </span>
                <strong className="text-[11px]">
                  3 source records · 0 owner approvals implied
                </strong>
                <a
                  className="text-[11px] font-bold text-[var(--profile-accent)] no-underline"
                  href="#evidence"
                >
                  Inspect source ledger
                </a>
              </div>
            ) : null}
          </section>

          {draft.showPortfolio ? (
            <ApplicationPortfolio
              className={`${sectionPadding} ${sidePadding}`}
              order={order("portfolio")}
            />
          ) : null}

          <section
            className={`order-[var(--story-order)] ml-0 grid grid-cols-[190px_minmax(0,.84fr)_minmax(290px,.74fr)] items-center gap-[clamp(24px,5vw,80px)] border-b border-[var(--profile-line)] bg-[color-mix(in_srgb,var(--profile-accent)_9%,var(--profile-bg))] ${sectionPadding} ${sidePadding} max-md:grid-cols-[130px_1fr] max-sm:grid-cols-1 max-sm:gap-5`}
            data-key="opportunity"
            id="opportunity"
            style={{ "--story-order": order("opportunity") } as CSSProperties}
          >
            <div
              aria-hidden="true"
              className="relative w-[150px] aspect-square rounded-full border border-[var(--profile-accent)] max-sm:w-[108px]"
            >
              <i className="absolute top-[24%] left-1/4 size-[21px] rounded-full bg-[var(--profile-accent)]" />
              <i className="absolute right-1/5 bottom-1/4 size-[13px] rounded-full bg-[var(--profile-accent)]" />
              <i className="absolute top-[17%] right-[19%] size-[7px] rounded-full bg-[var(--profile-accent)]" />
              <i className="absolute bottom-[17%] left-[21%] size-[9px] rounded-full bg-[var(--profile-accent)]" />
            </div>
            <div>
              <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
                05 / Draft collaboration path
              </p>
              <h3 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
                Where a relationship could start.
              </h3>
              <p className="mt-4 text-[13px] leading-[1.55] text-[var(--profile-muted)]">
                C&I delivery, storage integration and international EPC are
                framed as a draft opening, not as a public commitment.
              </p>
            </div>
            <dl className="m-0 max-md:col-span-2 max-sm:col-auto">
              {[
                [
                  "Looking for",
                  "Qualified delivery and system-integration partners",
                ],
                ["Where", "India, United States and selected global markets"],
                ["Next step", "Request a solution-fit brief"],
              ].map(([label, value]) => (
                <div
                  className="grid grid-cols-[110px_1fr] gap-3 border-t border-[var(--profile-line)] py-3 max-sm:grid-cols-[84px_1fr]"
                  key={label}
                >
                  <dt className="text-[10px] text-[var(--profile-muted)]">
                    {label}
                  </dt>
                  <dd className="m-0 text-[13px] font-semibold leading-[1.33]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {draft.showEvidence ? (
            <EvidenceLedger
              className={`${sectionPadding} ${sidePadding}`}
              order={order("evidence")}
            />
          ) : null}

          <section
            className={`order-[var(--story-order)] ml-0 border-b border-[var(--profile-line)] bg-[var(--profile-surface)] ${sectionPadding} ${sidePadding}`}
            data-key="record"
            id="record"
            style={{ "--story-order": order("record") } as CSSProperties}
          >
            <div className="grid grid-cols-[minmax(0,.62fr)_1fr] gap-12 max-md:grid-cols-1">
              <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
                07 / Permanent company record
              </p>
              <h3 className="m-0 max-w-[740px] font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
                One profile. Many physical and digital contexts.
              </h3>
            </div>
            <div className="mt-[clamp(32px,6vw,76px)] grid grid-cols-[.78fr_1.22fr] gap-[clamp(28px,6vw,100px)] max-sm:grid-cols-1 max-sm:gap-7">
              <dl className="m-0">
                {[
                  ["Legal identity", "Waaree Energies Limited"],
                  ["Operating since", "1990"],
                  ["Headquarters", "Mumbai, Maharashtra, India"],
                  ["Website", "waaree.com"],
                ].map(([label, value]) => (
                  <div
                    className="grid grid-cols-[118px_1fr] gap-[18px] border-t border-[var(--profile-line)] py-3 max-sm:grid-cols-[95px_1fr] max-sm:gap-3"
                    key={label}
                  >
                    <dt className="text-[10px] text-[var(--profile-muted)]">
                      {label}
                    </dt>
                    <dd className="m-0 text-xs font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <ContextWheel />
            </div>
          </section>
        </div>
        <footer
          className={`ml-0 flex min-h-[68px] items-center justify-between gap-5 border-t border-[var(--profile-line)] ${sidePadding} text-[10px] text-[var(--profile-muted)] max-sm:min-h-[100px] max-sm:flex-col max-sm:items-start max-sm:justify-center max-sm:py-[18px]`}
        >
          <span>
            Business Graph profile draft · authored from source-linked business
            information
          </span>
          <a
            className="text-[10px] font-bold text-[var(--profile-accent)] no-underline"
            href="https://www.waaree.com/about-us/"
            rel="noreferrer"
            target="_blank"
          >
            View primary source ↗
          </a>
        </footer>
      </article>
    </div>
  );
}

function ProfileTimeline({
  activeSection,
  onNavigate,
}: {
  activeSection: string;
  onNavigate(id: string): void;
}) {
  return (
    <nav
      className="absolute top-12 bottom-0 left-0 z-10 flex w-[54px] flex-col items-center justify-center gap-4 border-r border-[var(--profile-line)] bg-[color-mix(in_srgb,var(--profile-bg)_74%,transparent)] backdrop-blur-[14px] max-sm:sticky max-sm:top-2 max-sm:z-20 max-sm:h-px max-sm:w-px max-sm:items-start max-sm:justify-start max-sm:gap-0 max-sm:border-0 max-sm:bg-transparent max-sm:backdrop-blur-none"
      aria-label="Commercial Profile sections"
    >
      <span
        aria-hidden="true"
        className="absolute top-[16%] bottom-[16%] left-1/2 w-px bg-[var(--profile-line)] max-sm:top-[calc(50svh-132px)] max-sm:bottom-auto max-sm:left-[19px] max-sm:h-[264px] max-sm:bg-[color-mix(in_srgb,var(--profile-ink)_20%,transparent)]"
      />
      {sections.map(([id, label], index) => (
        <button
          aria-label={label}
          aria-pressed={activeSection === id}
          className="group relative z-[1] grid size-[30px] place-items-center rounded-full border border-[var(--profile-line)] bg-[var(--profile-bg)] p-0 text-[var(--profile-muted)] aria-pressed:border-[var(--profile-accent)] aria-pressed:bg-[var(--profile-accent)] aria-pressed:text-[#0c1816] aria-pressed:shadow-[0_0_0_4px_color-mix(in_srgb,var(--profile-accent)_17%,transparent)] max-sm:absolute max-sm:left-[5px]"
          key={id}
          onClick={() => onNavigate(id)}
          style={{ top: `calc(50svh - ${132 - index * 53}px)` }}
          type="button"
        >
          <i className="text-[7px] not-italic font-extrabold">
            {String(index + 1).padStart(2, "0")}
          </i>
          <span className="absolute left-[calc(100%+10px)] hidden min-w-max border border-[var(--profile-line)] bg-[var(--profile-bg)] px-2 py-1.5 text-[9px] font-bold text-[var(--profile-ink)] group-hover:block aria-pressed:block max-sm:hidden">
            {label}
          </span>
        </button>
      ))}
    </nav>
  );
}

function SystemMap({
  className,
  direction,
  motion,
  order,
}: {
  className: string;
  direction: VisualDirection;
  motion: boolean;
  order: number;
}) {
  const atlas = direction === "ATLAS";
  return (
    <section
      className={`order-[var(--story-order)] ml-0 grid min-h-[500px] grid-cols-[minmax(260px,.7fr)_1.3fr] items-center gap-[clamp(24px,6vw,110px)] border-b border-[var(--profile-line)] bg-[linear-gradient(100deg,color-mix(in_srgb,var(--profile-surface)_80%,transparent),transparent_62%),var(--profile-bg)] ${className} max-md:min-h-0 max-md:grid-cols-1`}
      data-key="system"
      id="system"
      style={{ "--story-order": order } as CSSProperties}
    >
      <div className={`max-w-[440px] ${atlas ? "md:order-2" : ""}`}>
        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
          02 / Energy system map
        </p>
        <h3 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
          Follow the value from material to megawatt.
        </h3>
        <p className="mt-4 text-[13px] leading-[1.55] text-[var(--profile-muted)]">
          A single diagram exposes how manufacturing, projects, storage and
          green hydrogen connect — the relationship logic a conventional company
          site usually makes the visitor assemble for themselves.
        </p>
      </div>
      <div
        aria-label="Solar energy system map"
        className="relative min-h-[360px] border border-[var(--profile-line)] bg-[linear-gradient(var(--profile-line)_1px,transparent_1px),linear-gradient(90deg,var(--profile-line)_1px,transparent_1px),color-mix(in_srgb,var(--profile-surface)_72%,transparent)] bg-[size:42px_42px] max-sm:min-h-[330px]"
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full"
          viewBox="0 0 760 420"
        >
          <path
            className="fill-none stroke-[var(--profile-accent)] [stroke-width:2]"
            d="M124 210C235 210 225 104 342 104S479 210 590 210M342 104v210M342 314c124 0 120-104 248-104"
          />
          <circle
            className="fill-[var(--profile-accent)]"
            cx="124"
            cy="210"
            r="8"
          />
          <circle
            className="fill-[var(--profile-accent)]"
            cx="342"
            cy="104"
            r="8"
          />
          <circle
            className="fill-[var(--profile-accent)]"
            cx="590"
            cy="210"
            r="8"
          />
          <circle
            className="fill-[var(--profile-accent)]"
            cx="342"
            cy="314"
            r="8"
          />
          <circle
            className={`fill-none stroke-[var(--profile-accent)] [stroke-width:2] ${motion ? "animate-pulse" : ""}`}
            cx="590"
            cy="210"
            r="64"
          />
        </svg>
        <SystemNode
          className="top-[44%] left-[3%] max-sm:w-[43%]"
          detail="Manufacturing scale"
          index="01"
          title="Cells & modules"
        />
        <SystemNode
          className="top-[7%] left-[38%] max-sm:left-[30%]"
          detail="Projects and O&M"
          index="02"
          title="EPC delivery"
        />
        <SystemNode
          className="top-[44%] right-[3%] max-sm:w-[43%]"
          detail="Utility and C&I"
          index="03"
          title="Power assets"
        />
        <SystemNode
          className="bottom-[7%] left-[38%] max-sm:bottom-[6%] max-sm:left-[30%]"
          detail="Firming and transition"
          index="04"
          title="Storage & H₂"
        />
      </div>
    </section>
  );
}

function SystemNode({
  className,
  index,
  title,
  detail,
}: {
  className: string;
  index: string;
  title: string;
  detail: string;
}) {
  return (
    <div
      className={`absolute grid w-[min(164px,27%)] gap-1 border border-[var(--profile-line)] bg-[color-mix(in_srgb,var(--profile-bg)_90%,transparent)] p-[11px] max-sm:p-2 ${className}`}
    >
      <span className="text-[9px] font-extrabold text-[var(--profile-accent)]">
        {index}
      </span>
      <strong className="text-xs leading-[1.2]">{title}</strong>
      <small className="text-[9px] text-[var(--profile-muted)]">{detail}</small>
    </div>
  );
}

function ApplicationPortfolio({
  className,
  order,
}: {
  className: string;
  order: number;
}) {
  return (
    <section
      className={`order-[var(--story-order)] ml-0 grid grid-cols-[minmax(240px,.65fr)_1.35fr] gap-[52px] border-b border-[var(--profile-line)] ${className} max-md:grid-cols-1`}
      data-key="portfolio"
      id="portfolio"
      style={{ "--story-order": order } as CSSProperties}
    >
      <div>
        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
          04 / Application portfolio
        </p>
        <h3 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
          Different buyers need different proof.
        </h3>
      </div>
      <div className="grid grid-cols-3 border-t border-[var(--profile-line)] max-md:grid-cols-1">
        {[
          [
            "Utility scale",
            "Factory capacity meets project delivery.",
            "Module supply, large-scale EPC and operating context in one view.",
            "See manufacturing → deployment",
          ],
          [
            "Commercial & industrial",
            "Energy systems built around operating cost.",
            "Solar, inverters and storage assembled into an implementation path.",
            "See solution-fit brief",
          ],
          [
            "Transition infrastructure",
            "Generation is only the first layer.",
            "Storage and green hydrogen context for more resilient energy systems.",
            "See emerging capability",
          ],
        ].map(([kind, title, text, action]) => (
          <article
            className={`grid min-h-[276px] content-start gap-3 border-r border-b border-[var(--profile-line)] p-[18px] last:border-r-0 first:bg-[color-mix(in_srgb,var(--profile-accent)_10%,transparent)] max-md:min-h-[170px] max-md:border-r-0 max-md:p-3.5`}
            key={kind}
          >
            <span className="text-[10px] font-bold uppercase text-[var(--profile-accent)]">
              {kind}
            </span>
            <strong className="font-['Bricolage_Grotesque_Variable'] text-[clamp(21px,2vw,33px)] font-[550] tracking-[-.05em] leading-[.96]">
              {title}
            </strong>
            <p className="m-0 text-[11px] leading-[1.55] text-[var(--profile-muted)]">
              {text}
            </p>
            <em className="mt-auto text-[10px] font-bold not-italic">
              {action}
            </em>
          </article>
        ))}
      </div>
    </section>
  );
}

function EvidenceLedger({
  className,
  order,
}: {
  className: string;
  order: number;
}) {
  return (
    <section
      className={`order-[var(--story-order)] ml-0 grid grid-cols-[minmax(260px,.62fr)_1.38fr] items-start gap-[clamp(30px,7vw,116px)] border-b border-[var(--profile-line)] ${className} max-md:grid-cols-1`}
      data-key="evidence"
      id="evidence"
      style={{ "--story-order": order } as CSSProperties}
    >
      <div>
        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--profile-accent)]">
          06 / Source ledger
        </p>
        <h3 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[clamp(32px,4.1vw,64px)] font-[540] tracking-[-.065em] leading-[.9]">
          Every major claim has a date and a source posture.
        </h3>
      </div>
      <div
        className="overflow-x-auto border-t border-[var(--profile-line)]"
        role="table"
        aria-label="Source-linked evidence ledger"
      >
        <div
          className="grid w-[500px] grid-cols-[1.35fr_.9fr_.8fr_.8fr] border-b border-[var(--profile-line)] text-[9px] font-extrabold uppercase tracking-[.1em] text-[var(--profile-muted)]"
          role="row"
        >
          <span className="border-r border-[var(--profile-line)] p-[13px]">
            Claim
          </span>
          <span className="border-r border-[var(--profile-line)] p-[13px]">
            Source
          </span>
          <span className="border-r border-[var(--profile-line)] p-[13px]">
            Freshness
          </span>
          <span className="p-[13px]">State</span>
        </div>
        {sourceRows.map((row) => (
          <div
            className="grid w-[500px] grid-cols-[1.35fr_.9fr_.8fr_.8fr] border-b border-[var(--profile-line)]"
            key={row.claim}
            role="row"
          >
            <strong
              className="border-r border-[var(--profile-line)] p-[13px] text-xs leading-[1.28]"
              role="cell"
            >
              {row.claim}
            </strong>
            <span
              className="border-r border-[var(--profile-line)] p-[13px] text-[10px] leading-[1.35] text-[var(--profile-muted)]"
              role="cell"
            >
              {row.source}
            </span>
            <span
              className="border-r border-[var(--profile-line)] p-[13px] text-[10px] leading-[1.35] text-[var(--profile-muted)]"
              role="cell"
            >
              {row.date}
            </span>
            <span
              className="p-[13px] text-[10px] font-bold text-[var(--profile-accent)]"
              role="cell"
            >
              Source linked
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContextWheel() {
  return (
    <div className="relative grid min-h-[250px] content-center border border-[var(--profile-line)] p-7 max-sm:min-h-[220px]">
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 w-[min(175px,44%)] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--profile-accent)]"
      />
      <span className="relative z-[1] text-center text-[10px] uppercase text-[var(--profile-muted)]">
        Reusable profile
      </span>
      <strong className="relative z-[1] mx-auto mt-2 max-w-[170px] text-center font-['Bricolage_Grotesque_Variable'] text-[17px] leading-[.96]">
        One source of commercial truth
      </strong>
      {[
        "Exhibition booth",
        "QR handoff",
        "Partner review",
        "Marketplace discovery",
      ].map((item, index) => (
        <i
          className={`absolute border border-[var(--profile-line)] bg-[var(--profile-bg)] px-2 py-1.5 text-[9px] not-italic text-[var(--profile-muted)] ${index === 0 ? "top-[18px] left-[18px]" : index === 1 ? "top-[18px] right-[18px]" : index === 2 ? "right-[18px] bottom-[18px]" : "bottom-[18px] left-[18px]"}`}
          key={item}
        >
          {item}
        </i>
      ))}
    </div>
  );
}

function BuilderStat({
  label,
  value,
  note,
  last = false,
}: {
  label: string;
  value: string;
  note: string;
  last?: boolean;
}) {
  return (
    <div
      className={`grid min-h-[92px] content-center gap-1 border-r border-white/10 p-3.5 last:border-r-0 max-sm:min-h-[66px] max-sm:border-r-0 max-sm:border-b max-sm:last:border-b-0 ${last ? "" : ""}`}
    >
      <span className="text-[10px] text-[#9eb0bd]">{label}</span>
      <strong className="font-['Bricolage_Grotesque_Variable'] text-2xl font-[560]">
        {value}
      </strong>
      <small className="text-[10px] text-[#9eb0bd]">{note}</small>
    </div>
  );
}

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-1">
      <p className="m-0 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#7ff1b2]">
        {eyebrow}
      </p>
      <h3 className="mt-2 font-['Bricolage_Grotesque_Variable'] text-[23px] font-[550] tracking-[-.045em] leading-[.98]">
        {title}
      </h3>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-[10px] font-extrabold uppercase tracking-[.1em] text-[#9eb0bd]">
        {label}
      </span>
      <input
        className="w-full border-0 border-b border-white/15 bg-transparent py-1.5 text-[13px] text-[#eaf2f7] outline-none"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange(value: string): void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-[10px] font-extrabold uppercase tracking-[.1em] text-[#9eb0bd]">
        {label}
      </span>
      <select
        aria-label={label}
        className="w-full border-0 border-b border-white/15 bg-transparent py-1.5 text-[13px] text-[#eaf2f7] outline-none [&_option]:bg-[#0d1b26] [&_option]:text-[#eaf2f7]"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map(([option, optionLabel]) => (
          <option key={option} value={option}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange(value: boolean): void;
}) {
  return (
    <label className="relative grid grid-cols-[1fr_auto] items-center gap-2.5 border-t border-white/10 py-2.5">
      <span className="grid gap-1">
        <strong className="text-xs">{label}</strong>
        <small className="text-[10px] leading-[1.3] text-[#9eb0bd]">
          {description}
        </small>
      </span>
      <input
        checked={checked}
        className="peer relative z-[1] h-5 w-[34px] cursor-pointer opacity-0"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <i
        aria-hidden="true"
        className="absolute right-0 h-5 w-[34px] rounded-full border border-white/10 after:absolute after:top-[3px] after:left-[3px] after:size-3 after:rounded-full after:bg-[#9eb0bd] after:transition peer-checked:border-[#7ff1b2] peer-checked:bg-[#7ff1b2]/10 peer-checked:after:translate-x-[14px] peer-checked:after:bg-[#7ff1b2]"
      />
    </label>
  );
}
