import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import { MissionNavigation } from "@/components/mission-navigation";
import { PwaRegister } from "@/components/pwa-register";
import { AuthGateProvider } from "@/components/auth-gate-provider";

export const metadata: Metadata = {
  title: "Mission Agni | Global AI Ecosystem",
  description: "Mission Agni is a global AI technology ecosystem, beginning with Learning Discovery.",
  applicationName: "Mission Agni",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Mission Agni" },
  icons: { icon: "/mission-sky-icon.svg", apple: "/mission-sky-icon.svg" },
  other: { "mobile-web-app-capable": "yes" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><AuthGateProvider><PwaRegister /><Suspense fallback={<div className="h-12 border-b border-slate-200 bg-white" />}><MissionNavigation /></Suspense>{children}</AuthGateProvider></body>
    </html>
  );
}
