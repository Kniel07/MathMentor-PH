import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MathMentor PH",
    short_name: "MathMentor",
    description:
      "Mathematics learning and teacher-preparation companion for BSEd Mathematics students and secondary learners in the Philippines.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#fafaff",
    theme_color: "#3b2fc0",
    categories: ["education"],
    lang: "en-PH",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Curriculum", url: "/curriculum" },
      { name: "Word Problems", url: "/word-problems" },
      { name: "Notebook", url: "/notebook" },
    ],
  };
}
