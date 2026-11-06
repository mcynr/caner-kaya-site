import type { MetadataRoute } from "next";
import { PROJECTS } from "@/content/projects";
import { QMAN_URL } from "@/lib/qman-seo";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const projectPages: MetadataRoute.Sitemap = PROJECTS.map((project) => ({
    url: `${SITE_URL}/projeler/${project.slug}`,
    changeFrequency: project.customPage ? "monthly" : "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/projeler`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...projectPages,
    {
      url: `${SITE_URL}/haberler`,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/sozluk`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/oyun`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    // Q Man kendi adresine taşındıysa o adresin site haritasında yer alır (middleware.ts)
    ...(QMAN_URL.startsWith(`${SITE_URL}/`)
      ? [{ url: QMAN_URL, changeFrequency: "weekly" as const, priority: 0.8 }]
      : []),
    {
      url: `${SITE_URL}/blok`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
