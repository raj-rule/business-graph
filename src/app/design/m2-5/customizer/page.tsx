import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfileForge } from "@/app/design/m2-5/profile-forge";

export const metadata: Metadata = {
  title: "Profile Forge Customizer | Business Graph",
  robots: { index: false, follow: false },
};

export default async function ProfileForgeCustomizerPage({
  searchParams,
}: {
  searchParams: Promise<{ businessId?: string; mode?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { businessId, mode } = await searchParams;
  return (
    <ProfileForge
      businessId={businessId}
      initialPane={mode === "preview" ? "draft" : "customize"}
      previewOnly={mode === "preview"}
    />
  );
}
