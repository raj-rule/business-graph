import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProfileForge } from "@/app/design/m2-5/profile-forge";

export const metadata: Metadata = {
  title: "Profile Forge | Business Graph",
  robots: { index: false, follow: false },
};

export default function M25DesignLabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main>
      <ProfileForge />
    </main>
  );
}
