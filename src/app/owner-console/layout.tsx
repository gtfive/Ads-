import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Owner Console | Mission Agni",
  description: "Private owner control center for Mission Agni.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function OwnerConsoleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
