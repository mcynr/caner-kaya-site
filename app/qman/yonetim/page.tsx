import type { Metadata } from "next";
import AdminPanel from "@/components/qman/AdminPanel";

export const metadata: Metadata = {
  title: { absolute: "Randevu paneli — Q Man Hair Club" },
  robots: { index: false, follow: false },
};

export default function YonetimPage() {
  return <AdminPanel />;
}
