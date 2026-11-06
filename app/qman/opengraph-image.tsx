import { ImageResponse } from "next/og";

export const alt = "Q Man Hair Club — Ordu erkek kuaförü, online randevu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Satori repeating-linear-gradient desteklemiyor: iki desen periyodu içeren kare karo kesintisiz döşenir
const BANDS = ["#e8220a", "#ffffff", "#1a3a9c", "#ffffff", "#e8220a", "#ffffff", "#1a3a9c", "#ffffff"];
const STRIPES = `linear-gradient(135deg, ${BANDS.map((c, i) => `${c} ${i * 12.5}%, ${c} ${(i + 1) * 12.5}%`).join(", ")})`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", backgroundColor: "#0c1220", color: "#f0f4fc" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 5, color: "#e8220a" }}>
            <div style={{ width: 40, height: 2, backgroundColor: "#e8220a", marginRight: 16 }} />
            ERKEK KUAFÖRÜ · ORDU
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 132, fontWeight: 900, lineHeight: 0.9, letterSpacing: -3, color: "#e8220a" }}>Q MAN</div>
            <div style={{ fontSize: 52, fontWeight: 700, marginTop: 14, letterSpacing: 10 }}>HAIR CLUB</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#9aa5c2" }}>
            Online randevu · Atatürk Blv. 364/A, Altınordu · 0540 006 52 53
          </div>
        </div>
        <div style={{ width: 92, height: "100%", display: "flex", backgroundImage: STRIPES, backgroundSize: "124px 124px", marginRight: 64 }} />
      </div>
    ),
    size,
  );
}
