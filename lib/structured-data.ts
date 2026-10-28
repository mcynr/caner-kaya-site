import type { Project } from "@/content/projects";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    url: SITE_URL,
    jobTitle: "Havacılık operasyonları & otomasyon",
  };
}

export function softwareApplicationJsonLd(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.summary,
    applicationCategory: "BrowserApplication",
    operatingSystem: "Chrome",
    softwareVersion: project.version,
    downloadUrl: `${SITE_URL}${project.download}`,
    offers: {
      price: "0",
      priceCurrency: "TRY",
    },
  };
}
