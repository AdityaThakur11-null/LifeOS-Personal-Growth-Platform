import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LifeOS",
    short_name: "LifeOS",
    description: "Your personal future planner.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#060b16",
    theme_color: "#060b16",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
