import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import { MissionNavigation } from "@/components/mission-navigation";
import { PwaRegister } from "@/components/pwa-register";
import { ServiceAccessGate } from "@/components/service-access-gate";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Mission Agni | Ads, Campaigns & Business Growth",
  description: "Mission Agni helps businesses manage advertising, understand campaign performance and turn interested visitors into customers.",
  applicationName: "Mission Agni",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Mission Agni" },
  icons: { icon: "/mission-sky-icon.svg", apple: "/mission-sky-icon.svg" },
  other: { "mobile-web-app-capable": "yes" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <PwaRegister />
        <Suspense fallback={<div className="h-12 border-b border-slate-200 bg-white" />}>
          <MissionNavigation />
        </Suspense>
        <div className="mission-global-content">{children}</div>
        <Suspense fallback={null}><ServiceAccessGate /></Suspense>
      </body>
    </html>
  );
}
