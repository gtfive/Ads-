import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { MissionNavigation } from "@/components/mission-navigation";

export const metadata: Metadata = {
  title: "AI Digital Studio | Global Portal",
  description: "A connected home for independent digital products and workflows.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col"><MissionNavigation />{children}</body>
    </html>
  );
}
