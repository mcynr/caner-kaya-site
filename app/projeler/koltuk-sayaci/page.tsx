import type { Metadata } from "next";
import KoltukSayaciLanding from "@/components/koltuk/KoltukSayaciLanding";

export const metadata: Metadata = {
  title: "Koltuk Sayacı — Kabini tek tıkla say",
  description:
    "18+ koltuk, INFT, WCH, CHLD ve refakatçi sayısını yolcu listesinden tek tıkla çıkaran Chrome uzantısı.",
};

export default function KoltukSayaciPage() {
  return <KoltukSayaciLanding />;
}
