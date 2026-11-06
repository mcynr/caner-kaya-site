import { SITE_URL } from "@/lib/site";
import { HOURS, QMAN, SERVICES } from "@/lib/qman";

/** Sitenin herkese açık adresi. Ayrı alan adı bağlanınca NEXT_PUBLIC_QMAN_URL ile değiştirilir. */
export const QMAN_URL = (process.env.NEXT_PUBLIC_QMAN_URL ?? `${SITE_URL}/qman`).replace(/\/+$/, "");

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Google'ın işletme bilgisini (adres, saat, telefon) okuyabilmesi için yapısal veri */
export function hairSalonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": `${QMAN_URL}#isletme`,
    name: QMAN.name,
    alternateName: ["Q Man Hair Club Ordu", "QMan Ordu", "Q Man Erkek Kuaförü"],
    description: "Ordu Altınordu'da erkek kuaförü: saç kesimi, sakal tasarımı, çocuk saç kesimi, saç boyama ve saç düzleştirme. Online randevu.",
    url: QMAN_URL,
    telephone: QMAN.phoneE164,
    image: ["fade", "makas", "salon"].map((name) => `${new URL(QMAN_URL).origin}/qman/${name}.jpg`),
    priceRange: "₺₺",
    address: {
      "@type": "PostalAddress",
      streetAddress: QMAN.address.street,
      addressLocality: QMAN.address.district,
      addressRegion: QMAN.address.city,
      postalCode: QMAN.address.postalCode,
      addressCountry: "TR",
    },
    areaServed: { "@type": "City", name: "Ordu" },
    hasMap: QMAN.googleMaps,
    sameAs: [QMAN.instagram],
    openingHoursSpecification: HOURS.flatMap((h, day) =>
      h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: SCHEMA_DAYS[day], opens: h.open, closes: h.close }] : [],
    ),
    makesOffer: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, description: s.description },
      ...(s.price !== null ? { price: String(s.price), priceCurrency: "TRY" } : {}),
    })),
    potentialAction: {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: `${QMAN_URL}#randevu`, inLanguage: "tr" },
      result: { "@type": "Reservation", name: "Kuaför randevusu" },
    },
  };
}
