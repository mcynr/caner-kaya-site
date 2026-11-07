"use client";

import { ArrowLeft, Check, Loader2, Phone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDateLong, QMAN, qmanHref } from "@/lib/qman";

type View = { id: string; hizmet: string; tarih: string; saat: string; dakika: number; ad: string };

/** Müşterinin kendi randevusunu görüp iptal ettiği sayfa (/qman/randevu?id=&token=) */
export default function ManageBooking() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const token = params.get("token") ?? "";
  const [booking, setBooking] = useState<View | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "cancelling" | "cancelled" | "error">("loading");
  const [error, setError] = useState("");
  const [home, setHome] = useState("/qman");

  useEffect(() => setHome(qmanHref()), []);

  useEffect(() => {
    fetch(`/api/qman/randevu?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Randevu bulunamadı");
        setBooking(data as View);
        setState("ready");
      })
      .catch((err: Error) => {
        setError(err.message);
        setState("error");
      });
  }, [id, token]);

  async function cancelBooking() {
    if (!window.confirm("Randevunu iptal etmek istediğine emin misin?")) return;
    setState("cancelling");
    const res = await fetch(`/api/qman/randevu?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      try {
        localStorage.removeItem("qman:randevu");
      } catch {
        /* yok say */
      }
      setState("cancelled");
    } else {
      setError(data.error ?? "İptal edilemedi");
      setState("error");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-[480px] rounded-[4px] border border-q-line bg-q-surface p-8 sm:p-10">
        <a href={home} className="inline-flex items-center gap-2 font-q-mono text-[10px] uppercase tracking-[0.12em] text-q-muted hover:text-q-fg">
          <ArrowLeft size={13} /> {QMAN.name}
        </a>
        <h1 className="mt-6 font-q-display text-[34px] font-bold leading-tight">
          Randevun<em className="italic text-q-red">.</em>
        </h1>

        {state === "loading" ? (
          <p className="mt-6 flex items-center gap-2 text-q-muted">
            <Loader2 size={16} className="animate-spin" /> Yükleniyor…
          </p>
        ) : null}

        {booking && (state === "ready" || state === "cancelling") ? (
          <>
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[14px]">
              <dt className="text-q-muted">Ad</dt>
              <dd>{booking.ad}</dd>
              <dt className="text-q-muted">Hizmet</dt>
              <dd>{booking.hizmet}</dd>
              <dt className="text-q-muted">Gün</dt>
              <dd>{formatDateLong(booking.tarih)}</dd>
              <dt className="text-q-muted">Saat</dt>
              <dd className="font-q-mono">
                {booking.saat} <span className="text-q-muted">· {booking.dakika} dk</span>
              </dd>
              <dt className="text-q-muted">Adres</dt>
              <dd>{QMAN.address.full}</dd>
            </dl>
            <button
              type="button"
              onClick={cancelBooking}
              disabled={state === "cancelling"}
              className="mt-8 w-full rounded-[2px] border border-q-red py-3 text-[12px] uppercase tracking-[0.1em] text-q-red transition-colors hover:bg-q-red hover:text-white disabled:opacity-50"
            >
              {state === "cancelling" ? "İptal ediliyor…" : "Randevuyu iptal et"}
            </button>
          </>
        ) : null}

        {state === "cancelled" ? (
          <div className="mt-6">
            <p className="flex items-center gap-2 text-[15px]">
              <Check size={18} className="text-q-red" /> Randevun iptal edildi. Haber verdiğin için teşekkürler.
            </p>
            <a
              href={`${home}#randevu`}
              className="mt-8 inline-block rounded-[2px] bg-q-red px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-white hover:bg-q-red-dark"
            >
              Yeni randevu al
            </a>
          </div>
        ) : null}

        {state === "error" ? <p className="mt-6 text-[14px] text-q-muted">{error}</p> : null}

        <p className="mt-8 border-t border-q-line pt-5 text-[12px] text-q-subtle">
          Saat değişikliği için:{" "}
          <a href={`tel:${QMAN.phoneE164}`} className="inline-flex items-center gap-1 text-q-muted hover:text-q-fg">
            <Phone size={11} /> {QMAN.phoneDisplay}
          </a>
        </p>
      </div>
    </main>
  );
}
