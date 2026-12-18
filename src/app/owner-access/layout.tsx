import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Owner Access | Mission Agni",
  description: "Restricted owner access gateway for Mission Agni.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function OwnerAccessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
