import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CDSP Shop",
    short_name: "CDSP",
    description:
      "Curated audio, workspace gear, apparel, and home essentials at CDSP Shop.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FAFAF9",
    theme_color: "#0F1E3D",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
