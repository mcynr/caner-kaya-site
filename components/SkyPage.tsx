import type { ReactNode } from "react";
import SkyBackdrop from "@/components/SkyBackdrop";

type SkyPageProps = {
  children: ReactNode;
};

/** Sabit gökyüzü arka planını ve içerik katmanını saran sayfa kabuğu. */
export default function SkyPage({ children }: SkyPageProps) {
  return (
    <>
      <SkyBackdrop />
      <div className="ks-sky relative">{children}</div>
    </>
  );
}
