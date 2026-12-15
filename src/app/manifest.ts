import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Mission Sky — Learn, Build, Grow",
    short_name: "Mission Sky",
    description: "Explore learning paths, discover your career direction, and grow with Mission Sky.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#f7f9fd",
    theme_color: "#071b34",
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/mission-sky-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/mission-sky-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
