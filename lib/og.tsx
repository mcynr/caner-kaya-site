import { ImageResponse } from "next/og";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

type OgCardOptions = {
  bg: string;
  /** Opsiyonel CSS background-image katmanı (örn. gün batımı gradyanı). */
  backgroundImage?: string;
  ink: string;
  accent: string;
  kicker: string;
  title: string;
  subtitle: string;
};

/** Tüm paylaşım görselleri için ortak kart üretir. Harici font indirmez. */
export function renderOgCard({
  bg,
  backgroundImage,
  ink,
  accent,
  kicker,
  title,
  subtitle,
}: OgCardOptions) {
  const cleanTitle = title.trim();
  const hasPeriod = cleanTitle.endsWith(".");
  const titleText = hasPeriod ? cleanTitle.slice(0, -1) : cleanTitle;
  const words = titleText.split(/\s+/).filter(Boolean);
  const titleSize = titleText.length > 30 ? 80 : titleText.length > 22 ? 88 : 96;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: bg,
          ...(backgroundImage ? { backgroundImage } : {}),
          color: ink,
          padding: "62px 76px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: accent,
              marginRight: 16,
            }}
          />
          <div style={{ display: "flex", fontSize: 24, fontWeight: 800, letterSpacing: 4 }}>
            CANER KAYA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: 1.5,
              opacity: 0.62,
              marginBottom: 20,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              maxWidth: 1048,
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: -3.5,
            }}
          >
            {words.map((word, index) => (
              <div
                key={`${word}-${index}`}
                style={{
                  display: "flex",
                  marginRight: index === words.length - 1 ? 0 : "0.26em",
                }}
              >
                {word}
                {hasPeriod && index === words.length - 1 ? (
                  <span style={{ color: accent }}>.</span>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            maxWidth: 960,
            fontSize: 28,
            fontWeight: 500,
            lineHeight: 1.35,
            opacity: 0.72,
          }}
        >
          {subtitle}
        </div>
      </div>
    ),
    { width: OG_WIDTH, height: OG_HEIGHT },
  );
}
