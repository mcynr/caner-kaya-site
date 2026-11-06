import type { Viewport } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "@/components/qman/qman.css";

const display = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-q-display",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-q-sans",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  variable: "--font-q-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0c1220",
};

export default function QmanLayout({ children }: { children: React.ReactNode }) {
  return <div className={`qman ${display.variable} ${sans.variable} ${mono.variable}`}>{children}</div>;
}
