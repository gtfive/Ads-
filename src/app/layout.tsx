import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "./globals.css";
import { MissionNavigation } from "@/components/mission-navigation";

export const metadata: Metadata = {
  title: "Mission Sky | Learning Discovery",
  description: "Discover practical learning paths and build skills with Mission Sky.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><Suspense fallback={<div className="h-12 border-b border-slate-200 bg-white" />}><MissionNavigation /></Suspense>{children}</body>
    </html>
  );
}
