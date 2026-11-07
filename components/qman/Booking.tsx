"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Check, Clock, Loader2, MessageCircle, Phone, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  bookingDates,
  bookingMessage,
  cleanCustomerName,
  cleanPhone,
  DAY_SHORT,
  dayOptions,
  findService,
  formatDateLong,
  HOURS,
  MONTHS,
  QMAN,
  qmanHref,
  SERVICES,
  weekday,
  whatsappLink,
  type TimeOption,
} from "@/lib/qman";
import { Kicker, Reveal } from "./Reveal";

type Confirmed = {
  id: string;
  token: string;
  hizmet: string;
  tarih: string;
  saat: string;
  dakika: number;
  ad: string;
};

const STORAGE_KEY = "qman:randevu";

function readSaved(): Confirmed | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Confirmed;
    // Geçmiş randevuyu gösterme
    const today = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
    return saved.tarih >= today ? saved : null;
  } catch {
    return null;
  }
}

function writeSaved(value: Confirmed | null) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* gizli sekme vb. */
  }
}

export function cancelUrl(b: { id: string; token: string }): string {
  return `${window.location.origin}${qmanHref("/randevu")}?id=${b.id}&token=${b.token}`;
}

/** Takvime ekle (.ics) */
function downloadIcs(b: Confirmed) {
  const [y, m, d] = b.tarih.split("-").map(Number);
  const [hh, mm] = b.saat.split(":").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d, hh - 3, mm));
  const end = new Date(start.getTime() + b.dakika * 60_000);
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Q Man Hair Club//Randevu//TR",
    "BEGIN:VEVENT",
    `UID:${b.id}@qmanhairclub`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`${QMAN.name} — ${b.hizmet}`)}`,
    `LOCATION:${esc(QMAN.address.full)}`,
    `DESCRIPTION:${esc(`Değişiklik için: ${QMAN.phoneDisplay}`)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Kuaför randevusu",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "qman-randevu.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function StepLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-6 w-6 place-items-center rounded-full border border-q-red/60 font-q-mono text-[10px] text-q-red">
        {n}
      </span>
      <span className="font-q-mono text-[11px] uppercase tracking-[0.12em] text-q-muted">{children}</span>
    </div>
  );
}

export default function Booking({
  serviceId,
  onServiceChange,
}: {
  serviceId: string | null;
  onServiceChange: (id: string) => void;
}) {
  const [now, setNow] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [options, setOptions] = useState<TimeOption[] | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [saved, setSaved] = useState<Confirmed | null>(null);
  const [reload, setReload] = useState(0);

  const service = findService(serviceId);

  // Tarihler tarayıcı saatine göre hesaplanır (sunucu ile uyumsuzluk olmasın diye yüklendikten sonra)
  useEffect(() => {
    const t = Date.now();
    setNow(t);
    setSaved(readSaved());
    const first = bookingDates(t).find((d) => dayOptions(d, 30, {}, 1, t).length > 0);
    setDate(first ?? null);
  }, []);

  const dates = useMemo(() => (now ? bookingDates(now) : []), [now]);

  // Hizmet ya da gün değişince boş saatleri getir
  useEffect(() => {
    if (!service || !date || !now) return;
    let cancelled = false;
    setOptions(null);
    setTime(null);
    fetch(`/api/qman/musait?tarih=${date}&hizmet=${service.id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { enabled: boolean; saatler: TimeOption[] }) => {
        if (cancelled) return;
        setOnline(data.enabled);
        setOptions(data.saatler);
      })
      .catch(() => {
        if (cancelled) return;
        // Sunucuya ulaşılamazsa saatleri yine göster, talep WhatsApp'tan gitsin
        setOnline(false);
        setOptions(dayOptions(date, service.minutes));
      });
    return () => {
      cancelled = true;
    };
  }, [service, date, now, reload]);

  const nameOk = cleanCustomerName(name) !== null;
  const phoneOk = cleanPhone(phone) !== null;
  const ready = Boolean(service && date && time && nameOk && phoneOk);

  const fallbackMessage = useMemo(
    () =>
      service && date && time
        ? bookingMessage({ name: name.trim() || "-", service: service.name, date, time, phone: phone.trim(), note: note.trim() })
        : `Merhaba, ${QMAN.name} için randevu almak istiyorum.`,
    [service, date, time, name, phone, note],
  );

  const submit = useCallback(async () => {
    if (!service || !date || !time) return;
    setError(null);
    if (!nameOk) return setError("Adınızı yazın (en az 2 harf).");
    if (!phoneOk) return setError("Geçerli bir cep telefonu yazın (05xx xxx xx xx).");

    if (online === false) {
      window.open(whatsappLink(fallbackMessage), "_blank", "noopener");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/qman/randevu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hizmet: service.id, tarih: date, saat: time, ad: name, telefon: phone, not: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503 && data.enabled === false) {
        setOnline(false);
        setError("Online randevu şu an kapalı. Talebinizi WhatsApp'tan iletebilirsiniz.");
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Randevu alınamadı, lütfen tekrar deneyin.");
        if (res.status === 409) setReload((r) => r + 1);
        return;
      }
      const b = data as Confirmed;
      setConfirmed(b);
      setSaved(b);
      writeSaved(b);
    } catch {
      setError("Bağlantı kurulamadı. İnternetinizi kontrol edin ya da bizi arayın.");
    } finally {
      setSending(false);
    }
  }, [service, date, time, nameOk, phoneOk, online, fallbackMessage, name, phone, note]);

  function reset() {
    setConfirmed(null);
    setTime(null);
    setNote("");
    setReload((r) => r + 1);
  }

  const inputClass =
    "w-full rounded-[2px] border border-q-line bg-q-bg px-4 py-3 text-[14px] text-q-fg placeholder:text-q-subtle outline-none transition-colors focus:border-q-red";

  return (
    <section id="randevu" className="bg-q-surface px-4 py-20 sm:px-8 md:py-24 lg:px-16" aria-labelledby="randevu-baslik">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <Reveal>
            <Kicker>Online randevu</Kicker>
            <h2
              id="randevu-baslik"
              className="mt-5 font-q-display text-[clamp(38px,4.4vw,58px)] font-bold leading-[1.02] tracking-[-0.01em]"
            >
              Koltuğun hazır, <em className="font-normal italic text-q-red">sıranı ayır.</em>
            </h2>
          </Reveal>
          <Reveal index={1}>
            <p className="max-w-[320px] text-[14px] leading-[1.7] text-q-muted md:text-right">
              Hizmeti, günü ve saati seç; bir dakikada randevun hazır. Beklemek yok, sıra derdi yok.
            </p>
          </Reveal>
        </div>

        {saved && !confirmed ? (
          <div className="mb-8 flex flex-col gap-3 rounded-[4px] border border-q-red/40 bg-q-red-tint px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px]">
              <span className="font-semibold">Yaklaşan randevun:</span> {formatDateLong(saved.tarih)}, {saved.saat} · {saved.hizmet}
            </p>
            <a href={cancelUrl(saved)} className="font-q-mono text-[11px] uppercase tracking-[0.1em] text-q-red hover:underline">
              Görüntüle / iptal et →
            </a>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[4px] border border-q-line bg-q-bg">
          <AnimatePresence mode="wait">
            {confirmed ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="px-6 py-12 text-center sm:px-12"
              >
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-q-red text-white">
                  <Check size={28} strokeWidth={2.5} />
                </div>
                <h3 className="mt-6 font-q-display text-[34px] font-bold leading-tight">
                  Randevun alındı, <em className="font-normal italic text-q-red">{confirmed.ad.split(" ")[0]}.</em>
                </h3>
                <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-[1.7] text-q-muted">
                  <span className="text-q-fg">{formatDateLong(confirmed.tarih)}</span> saat{" "}
                  <span className="text-q-fg">{confirmed.saat}</span> · {confirmed.hizmet}
                  <br />
                  Adres: {QMAN.address.full}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => downloadIcs(confirmed)}
                    className="inline-flex items-center gap-2 rounded-[2px] bg-q-red px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-q-red-dark"
                  >
                    <CalendarPlus size={16} /> Takvime ekle
                  </button>
                  <a
                    href={whatsappLink(
                      `${bookingMessage({ name: confirmed.ad, service: confirmed.hizmet, date: confirmed.tarih, time: confirmed.saat })}\n(Siteden randevu aldım.)`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[2px] border border-q-line-soft px-6 py-3 text-[12px] uppercase tracking-[0.1em] text-q-muted transition-colors hover:border-q-fg hover:text-q-fg"
                  >
                    <MessageCircle size={16} /> WhatsApp&apos;tan bildir
                  </a>
                </div>
                <p className="mt-8 text-[12px] leading-[1.7] text-q-subtle">
                  Gelemeyecek misin?{" "}
                  <a href={cancelUrl(confirmed)} className="text-q-red underline-offset-2 hover:underline">
                    Randevunu buradan iptal et
                  </a>{" "}
                  ya da {QMAN.phoneDisplay} numarasını ara.
                </p>
                <button type="button" onClick={reset} className="mt-6 font-q-mono text-[11px] uppercase tracking-[0.1em] text-q-muted hover:text-q-fg">
                  Yeni randevu al
                </button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                {/* 1 — Hizmet */}
                <div className="border-b border-q-line p-5 sm:p-8 lg:border-b-0 lg:border-r">
                  <StepLabel n={1}>Hizmet seç</StepLabel>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {SERVICES.map((s) => {
                      const active = s.id === serviceId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onServiceChange(s.id)}
                          aria-pressed={active}
                          className={`flex items-center justify-between gap-3 rounded-[2px] border px-4 py-3 text-left transition-colors ${
                            active ? "border-q-red bg-q-red-tint" : "border-q-line hover:border-q-line-soft"
                          }`}
                        >
                          <span className="text-[14px] font-medium">{s.name}</span>
                          <span className="shrink-0 font-q-mono text-[10px] text-q-muted">
                            {s.price !== null ? `₺${s.price} · ` : ""}
                            {s.minutes} dk
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2 — Gün */}
                  <div className="mt-8">
                    <StepLabel n={2}>Gün seç</StepLabel>
                    <div className="q-noscroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
                      {dates.length === 0
                        ? Array.from({ length: 7 }, (_, i) => (
                            <div key={i} className="h-[74px] w-[62px] shrink-0 animate-pulse rounded-[2px] bg-q-raised" />
                          ))
                        : dates.map((d, i) => {
                            const closed = HOURS[weekday(d)] === null || (now !== null && dayOptions(d, 30, {}, 1, now).length === 0);
                            const active = d === date;
                            const day = Number(d.slice(8));
                            return (
                              <button
                                key={d}
                                type="button"
                                disabled={closed}
                                onClick={() => setDate(d)}
                                aria-pressed={active}
                                aria-label={`${formatDateLong(d)}${closed ? " — kapalı" : ""}`}
                                className={`flex h-[74px] w-[62px] shrink-0 flex-col items-center justify-center rounded-[2px] border transition-colors ${
                                  active
                                    ? "border-q-red bg-q-red text-white"
                                    : closed
                                      ? "cursor-not-allowed border-q-line text-q-subtle opacity-50"
                                      : "border-q-line hover:border-q-line-soft"
                                }`}
                              >
                                <span className={`font-q-mono text-[9px] uppercase tracking-[0.1em] ${active ? "text-white/80" : "text-q-muted"}`}>
                                  {i === 0 ? "Bugün" : i === 1 ? "Yarın" : DAY_SHORT[weekday(d)]}
                                </span>
                                <span className="mt-1 font-q-display text-[22px] font-bold leading-none">{day}</span>
                                <span className={`mt-1 text-[10px] ${active ? "text-white/80" : "text-q-subtle"}`}>
                                  {closed ? "Kapalı" : MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)}
                                </span>
                              </button>
                            );
                          })}
                    </div>
                  </div>

                  {/* 3 — Saat */}
                  <div className="mt-8">
                    <StepLabel n={3}>Saat seç</StepLabel>
                    {!service ? (
                      <p className="rounded-[2px] border border-dashed border-q-line px-4 py-6 text-center text-[13px] text-q-muted">
                        Boş saatleri görmek için önce bir hizmet seç.
                      </p>
                    ) : options === null ? (
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                        {Array.from({ length: 10 }, (_, i) => (
                          <div key={i} className="h-10 animate-pulse rounded-[2px] bg-q-raised" />
                        ))}
                      </div>
                    ) : options.length === 0 ? (
                      <p className="rounded-[2px] border border-dashed border-q-line px-4 py-6 text-center text-[13px] text-q-muted">
                        Bu gün için uygun saat kalmadı. Başka bir gün seç ya da bizi ara.
                      </p>
                    ) : (
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                        {options.map((o) => {
                          const active = o.time === time;
                          return (
                            <button
                              key={o.time}
                              type="button"
                              disabled={!o.available}
                              onClick={() => setTime(o.time)}
                              aria-pressed={active}
                              aria-label={`${o.time}${o.available ? "" : " — dolu"}`}
                              className={`h-10 rounded-[2px] border font-q-mono text-[13px] transition-colors ${
                                active
                                  ? "border-q-red bg-q-red text-white"
                                  : o.available
                                    ? "border-q-line hover:border-q-red/60"
                                    : "cursor-not-allowed border-q-line text-q-subtle line-through opacity-40"
                              }`}
                            >
                              {o.time}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* 4 — Bilgiler + özet */}
                <div className="flex flex-col p-5 sm:p-8">
                  <StepLabel n={4}>Bilgilerin</StepLabel>
                  <form
                    className="flex flex-1 flex-col gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void submit();
                    }}
                  >
                    <label className="sr-only" htmlFor="q-ad">
                      Ad soyad
                    </label>
                    <input
                      id="q-ad"
                      className={inputClass}
                      placeholder="Ad soyad"
                      autoComplete="name"
                      maxLength={40}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <label className="sr-only" htmlFor="q-tel">
                      Cep telefonu
                    </label>
                    <input
                      id="q-tel"
                      className={inputClass}
                      placeholder="Cep telefonu (05xx xxx xx xx)"
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <label className="sr-only" htmlFor="q-not">
                      Not
                    </label>
                    <textarea
                      id="q-not"
                      className={`${inputClass} min-h-[84px] resize-none`}
                      placeholder="Not (isteğe bağlı) — örn. orta fade, üst uzun kalsın"
                      maxLength={200}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />

                    <div className="mt-3 rounded-[2px] border border-q-line bg-q-surface p-5">
                      <p className="font-q-mono text-[10px] uppercase tracking-[0.12em] text-q-muted">Özet</p>
                      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
                        <dt className="text-q-muted">Hizmet</dt>
                        <dd className="text-right">{service?.name ?? "—"}</dd>
                        <dt className="text-q-muted">Gün</dt>
                        <dd className="text-right">{date ? formatDateLong(date) : "—"}</dd>
                        <dt className="text-q-muted">Saat</dt>
                        <dd className="text-right font-q-mono">
                          {time ?? "—"}
                          {time && service ? <span className="text-q-muted"> · {service.minutes} dk</span> : null}
                        </dd>
                      </dl>
                    </div>

                    {error ? (
                      <p role="alert" className="flex items-start gap-2 text-[13px] text-[#ff8a7a]">
                        <X size={16} className="mt-[2px] shrink-0" /> {error}
                      </p>
                    ) : null}

                    <div className="mt-auto pt-3">
                      <button
                        type="submit"
                        disabled={!ready || sending}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-q-red px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-q-red-dark disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {sending ? <Loader2 size={16} className="animate-spin" /> : online === false ? <MessageCircle size={16} /> : <Clock size={16} />}
                        {online === false ? "WhatsApp ile randevu iste" : "Randevuyu onayla"}
                      </button>
                      <p className="mt-3 text-center text-[11px] leading-[1.6] text-q-subtle">
                        {online === false
                          ? "Talebin WhatsApp'tan iletilir, ekibimiz onaylar."
                          : "Bilgilerin sadece randevun için kullanılır."}{" "}
                        Acelen mi var?{" "}
                        <a href={`tel:${QMAN.phoneE164}`} className="inline-flex items-center gap-1 text-q-muted hover:text-q-fg">
                          <Phone size={11} /> {QMAN.phoneDisplay}
                        </a>
                      </p>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
