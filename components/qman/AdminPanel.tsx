"use client";

import { ChevronLeft, ChevronRight, LogOut, MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { addDays, formatDateLong, istanbulNow } from "@/lib/qman";

type Row = { id: string; saat: string; dakika: number; hizmet: string; ad: string; telefon: string; not: string };

const KEY = "qman:yonetim";

/** İşletmenin günlük randevu listesi (/qman/yonetim). Şifre Vercel'deki QMAN_YONETIM_SIFRE. */
export default function AdminPanel() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [date, setDate] = useState(() => istanbulNow().date);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (pass: string, day: string) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/qman/yonetim?tarih=${day}`, { headers: { "x-qman-sifre": pass }, cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error ?? "Hata");
          if (res.status === 401) {
            setAuthed(false);
            try {
              sessionStorage.removeItem(KEY);
            } catch {
              /* yok say */
            }
          }
          return;
        }
        setAuthed(true);
        setRows(data.randevular);
        try {
          sessionStorage.setItem(KEY, pass);
        } catch {
          /* yok say */
        }
      } catch {
        setError("Bağlantı hatası");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved) {
        setPassword(saved);
        void load(saved, date);
      }
    } catch {
      /* yok say */
    }
    // sadece ilk açılışta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (authed) void load(password, date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  async function remove(row: Row) {
    if (!window.confirm(`${row.saat} — ${row.ad} randevusu iptal edilsin mi?`)) return;
    const res = await fetch(`/api/qman/yonetim?id=${row.id}`, { method: "DELETE", headers: { "x-qman-sifre": password } });
    if (res.ok) void load(password, date);
    else setError("İptal edilemedi");
  }

  if (!authed) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <form
          className="w-full max-w-[360px] rounded-[4px] border border-q-line bg-q-surface p-8"
          onSubmit={(e) => {
            e.preventDefault();
            void load(password, date);
          }}
        >
          <p className="font-q-display text-[22px] font-black uppercase tracking-[0.06em] text-q-red">Q Man</p>
          <h1 className="mt-1 text-[14px] text-q-muted">Randevu paneli</h1>
          <label htmlFor="sifre" className="mt-6 block font-q-mono text-[10px] uppercase tracking-[0.12em] text-q-muted">
            Şifre
          </label>
          <input
            id="sifre"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-[2px] border border-q-line bg-q-bg px-4 py-3 outline-none focus:border-q-red"
          />
          {error ? <p className="mt-3 text-[13px] text-[#ff8a7a]">{error}</p> : null}
          <button
            type="submit"
            disabled={!password || loading}
            className="mt-5 w-full rounded-[2px] bg-q-red py-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-40"
          >
            {loading ? "Kontrol ediliyor…" : "Giriş"}
          </button>
        </form>
      </main>
    );
  }

  const today = istanbulNow().date;

  return (
    <main className="mx-auto min-h-screen max-w-[760px] px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-q-display text-[22px] font-black uppercase tracking-[0.06em] text-q-red">Q Man</p>
          <h1 className="text-[13px] text-q-muted">Randevu paneli</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            try {
              sessionStorage.removeItem(KEY);
            } catch {
              /* yok say */
            }
            setAuthed(false);
            setPassword("");
            setRows(null);
          }}
          className="inline-flex items-center gap-2 text-[12px] text-q-muted hover:text-q-fg"
        >
          <LogOut size={14} /> Çıkış
        </button>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 rounded-[4px] border border-q-line bg-q-surface px-3 py-3">
        <button type="button" aria-label="Önceki gün" onClick={() => setDate(addDays(date, -1))} className="grid h-9 w-9 place-items-center hover:text-q-red">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="font-q-display text-[20px] font-bold">{formatDateLong(date)}</p>
          {date !== today ? (
            <button type="button" onClick={() => setDate(today)} className="font-q-mono text-[10px] uppercase tracking-[0.1em] text-q-red">
              Bugüne dön
            </button>
          ) : (
            <p className="font-q-mono text-[10px] uppercase tracking-[0.1em] text-q-muted">Bugün</p>
          )}
        </div>
        <button type="button" aria-label="Sonraki gün" onClick={() => setDate(addDays(date, 1))} className="grid h-9 w-9 place-items-center hover:text-q-red">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-[12px] text-q-muted">
        <span>{rows ? `${rows.length} randevu` : ""}</span>
        <button type="button" onClick={() => void load(password, date)} className="inline-flex items-center gap-1 hover:text-q-fg">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Yenile
        </button>
      </div>
      {error ? <p className="mt-3 text-[13px] text-[#ff8a7a]">{error}</p> : null}

      <ul className="mt-4 flex flex-col gap-2">
        {rows?.length === 0 ? (
          <li className="rounded-[4px] border border-dashed border-q-line px-4 py-10 text-center text-[13px] text-q-muted">Bu gün için randevu yok.</li>
        ) : null}
        {rows?.map((r) => {
          const digits = r.telefon.replace(/\D/g, "").replace(/^0/, "90");
          return (
            <li key={r.id} className="flex gap-4 rounded-[4px] border border-q-line bg-q-raised p-4">
              <div className="w-[64px] shrink-0">
                <p className="font-q-mono text-[18px] text-q-red">{r.saat}</p>
                <p className="font-q-mono text-[10px] text-q-muted">{r.dakika} dk</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{r.ad}</p>
                <p className="text-[13px] text-q-muted">{r.hizmet}</p>
                {r.not ? <p className="mt-1 text-[12px] italic text-q-muted">“{r.not}”</p> : null}
                <div className="mt-2 flex flex-wrap gap-4 text-[12px]">
                  <a href={`tel:${r.telefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 text-q-fg hover:text-q-red">
                    <Phone size={12} /> {r.telefon}
                  </a>
                  <a
                    href={`https://wa.me/${digits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-q-muted hover:text-q-fg"
                  >
                    <MessageCircle size={12} /> WhatsApp
                  </a>
                </div>
              </div>
              <button type="button" onClick={() => void remove(r)} aria-label="Randevuyu iptal et" className="self-start p-1 text-q-subtle hover:text-q-red">
                <Trash2 size={16} />
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
