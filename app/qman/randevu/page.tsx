import type { Metadata } from "next";
import { Suspense } from "react";
import ManageBooking from "@/components/qman/ManageBooking";

export const metadata: Metadata = {
  title: { absolute: "Randevum — Q Man Hair Club" },
  robots: { index: false, follow: false },
};

export default function RandevuPage() {
  return (
    <Suspense>
      <ManageBooking />
    </Suspense>
  );
}
