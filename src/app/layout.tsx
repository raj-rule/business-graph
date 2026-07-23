import type { Metadata } from "next";
import type { ReactNode } from "react";

import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/ibm-plex-sans";

import "./globals.css";

export const metadata: Metadata = {
  title: "Business Graph",
  description:
    "Reusable Commercial Profiles for business discovery and relationships.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
