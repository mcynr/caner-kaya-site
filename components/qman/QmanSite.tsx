"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarCheck, Clock, Instagram, MapPin, Menu, MessageCircle, Navigation, Phone, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { hoursSummary, MAPS_DIRECTIONS, MAPS_EMBED, openStatus, QMAN, SERVICES, whatsappLink } from "@/lib/qman";
import Booking from "./Booking";
import { Kicker, Reveal } from "./Reveal";

const NAV = [
  { href: "#hizmetler", label: "Hizmetler" },
  { href: "#salon", label: "Salon" },
  { href: "#randevu", label: "Randevu" },
  { href: "#yorumlar", label: "Yorumlar" },
  { href: "#ulasim", label: "Ulaşım" },
];

/** Google'daki gerçek yorumlardan */
const REVIEWS = [
  {
    name: "Erkan Polat",
    text: "İstanbul ve Bodrum'dan sonra üst düzey kalite, hijyen ve ustalık şimdi de Ordu'da. Ordu'ya ve Ordululara yakışan bir mekân olmuş. Herkese tavsiye ederim.",
  },
  {
    name: "Tunahan Fatih Çelik",
    text: "Yeni açılan bu erkek kuaförüne ilk kez geldim ve gerçekten çok memnun kaldım. Mekân oldukça temiz, ferah ve modern bir tasarıma sahip.",
  },
  {
    name: "Nuh Kasap",
    text: "Temiz ortam, güler yüzlü hizmet ve profesyonel dokunuş. Yeni mekân çok başarılı olmuş, hayırlı işler.",
  },
];

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className="font-q-display text-[22px] font-black uppercase tracking-[0.06em] text-q-red">Q Man</span>
      <span className="font-q-mono text-[9px] tracking-[0.22em] text-q-muted">HAIR CLUB</span>
    </span>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-q-line bg-q-bg/95 backdrop-blur-md">
        <nav className="mx-auto flex h-[64px] max-w-[1400px] items-center justify-between px-4 sm:px-8 lg:px-16" aria-label="Ana menü">
          <a href="#" aria-label={`${QMAN.name} — başa dön`}>
            <Wordmark />
          </a>
          <ul className="hidden items-center gap-9 md:flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-[12px] uppercase tracking-[0.1em] text-q-muted transition-colors hover:text-q-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <a
              href={`tel:${QMAN.phoneE164}`}
              className="hidden items-center gap-2 font-q-mono text-[11px] text-q-muted transition-colors hover:text-q-fg lg:inline-flex"
            >
              <Phone size={13} /> {QMAN.phoneDisplay}
            </a>
            <a
              href="#randevu"
              className="hidden rounded-[2px] border border-q-red px-[22px] py-[9px] text-[11px] uppercase tracking-[0.1em] text-q-red transition-colors hover:bg-q-red hover:text-white sm:inline-block"
            >
              Randevu al
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center text-q-fg md:hidden"
              onClick={() => setOpen(true)}
              aria-label="Menüyü aç"
              aria-expanded={open}
            >
              <Menu size={24} />
            </button>
          </div>
        </nav>
      </header>

      {/* Menü başlığın dışında: başlıktaki backdrop-blur, içindeki "fixed" öğeyi başlığın boyutuna hapsediyordu */}
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[60] flex h-[100dvh] flex-col bg-q-bg px-4 pb-8 sm:px-8 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
          >
            <div className="flex h-[64px] items-center justify-between">
              <Wordmark />
              <button type="button" className="grid h-10 w-10 place-items-center" onClick={() => setOpen(false)} aria-label="Menüyü kapat">
                <X size={26} />
              </button>
            </div>
            <ul className="flex flex-1 flex-col items-center justify-center gap-8">
              {NAV.map((item, i) => (
                <motion.li key={item.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                  <a href={item.href} onClick={() => setOpen(false)} className="font-q-display text-[38px] font-bold">
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <a
              href="#randevu"
              onClick={() => setOpen(false)}
              className="block rounded-[2px] bg-q-red py-4 text-center text-[13px] font-semibold uppercase tracking-[0.12em] text-white"
            >
              Randevu al
            </a>
            <a href={`tel:${QMAN.phoneE164}`} className="mt-3 block py-3 text-center font-q-mono text-[13px] text-q-muted">
              {QMAN.phoneDisplay}
            </a>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const lines: { text: string; accent?: boolean }[] = [{ text: "Tarzın" }, { text: "burada" }, { text: "şekillenir.", accent: true }];

  return (
    <section className="q-hero-bg relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-4 pb-16 pt-28 sm:px-8 md:pb-20 lg:px-16">
      {/* Telefonda fotoğraf zemine yayılır */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/qman/fade-sm.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[65%_35%] lg:hidden" />
      <div
        aria-hidden
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(to bottom, rgba(12,18,32,0.6) 0%, rgba(12,18,32,0.68) 35%, rgba(12,18,32,0.93) 68%, rgb(12,18,32) 100%)",
        }}
      />
      <div aria-hidden className="q-grain absolute inset-0" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] items-end gap-16 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <motion.div
            className="mb-6 flex items-center gap-3"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <span className="block h-px w-7 bg-q-red" />
            <span className="font-q-mono text-[10px] uppercase tracking-[0.16em] text-q-red">Erkek kuaförü · Altınordu / Ordu</span>
          </motion.div>

          <h1 className="font-q-display text-[clamp(56px,12vw,80px)] font-black leading-[0.92] tracking-[-0.02em] md:text-[clamp(64px,8vw,124px)]">
            {lines.map((line, i) => (
              <span key={line.text} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <motion.span
                  className={`block ${line.accent ? "font-bold italic text-q-red" : ""}`}
                  initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
                  animate={{ clipPath: "inset(0 0% 0 0)" }}
                  transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.1 + i * 0.12 }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
            <span className="sr-only"> — {QMAN.name}, Ordu erkek kuaförü</span>
          </h1>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.5 }}
          >
            <p className="mb-10 mt-6 max-w-[440px] text-[15px] leading-[1.8] text-q-muted">
              Temiz bir salon, güler yüzlü ekip ve usta eller. Atatürk Bulvarı&apos;nda, Ordu&apos;ya yakışan bir erkek kuaförü — online
              randevunla sıra beklemeden koltuğa geç.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#randevu"
                className="inline-flex items-center gap-2 rounded-[2px] bg-q-red px-8 py-[14px] text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-q-red-dark"
              >
                <CalendarCheck size={16} /> Randevu al
              </a>
              <a
                href={`tel:${QMAN.phoneE164}`}
                className="inline-flex items-center gap-2 rounded-[2px] border border-q-line-soft px-8 py-[14px] text-[12px] uppercase tracking-[0.1em] text-q-muted transition-colors hover:border-q-fg hover:text-q-fg"
              >
                <Phone size={15} /> Hemen ara
              </a>
              <a
                href={QMAN.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-2 text-[13px] text-q-muted transition-colors hover:text-q-fg"
              >
                <span className="flex text-q-red" aria-hidden>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={13} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
                <span>
                  <strong className="font-semibold text-q-fg">{QMAN.rating.value.toLocaleString("tr-TR")}</strong> · {QMAN.rating.count}{" "}
                  Google yorumu
                </span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Masaüstünde kemerli çerçeve: salondaki aynalara gönderme */}
        <motion.figure
          className="relative hidden lg:block"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        >
          <div className="q-arch border border-q-red/50 p-3">
            <div className="q-arch relative aspect-[3/4] h-[min(66vh,620px)] overflow-hidden bg-q-raised">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/qman/fade.jpg"
                alt="Q Man Hair Club'da berber, müşterinin saçını makineyle kesiyor; arkada kemerli aynalar"
                className="absolute inset-0 h-full w-full object-cover object-[60%_40%]"
              />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[rgba(12,18,32,0.7)] to-transparent" />
            </div>
          </div>
          <div aria-hidden className="q-pole -left-9 top-[18%] h-[52%] w-[10px] rounded-full opacity-80" />
          <figcaption className="absolute bottom-7 left-8 font-q-mono text-[10px] uppercase tracking-[0.16em] text-white/80">
            Atatürk Blv. 364/A · Salonumuz
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

const PHOTOS = [
  { src: "makas", alt: "Berber makas ve tarakla müşterinin saçını şekillendiriyor", label: "Makas işçiliği" },
  { src: "fade", alt: "Berber makineyle fade kesim yapıyor, arkada kemerli aynalar", label: "Fade & kontur" },
  { src: "salon", alt: "Q Man Hair Club'ın kırmızı duvarlı, kemerli aynalı salonu", label: "Salonumuz" },
];

function Gallery() {
  return (
    <section id="salon" className="bg-q-surface px-4 py-20 sm:px-8 md:py-24 lg:px-16" aria-labelledby="salon-baslik">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <Kicker>Salonumuz</Kicker>
            <h2 id="salon-baslik" className="mt-5 font-q-display text-[clamp(38px,4vw,54px)] font-bold leading-[1.05]">
              İşçilik, <em className="italic text-q-red">yakından.</em>
            </h2>
          </Reveal>
          <Reveal index={1}>
            <a
              href={QMAN.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-q-mono text-[11px] uppercase tracking-[0.1em] text-q-muted transition-colors hover:text-q-fg"
            >
              <Instagram size={14} /> Daha fazlası <span className="normal-case">{QMAN.instagramHandle}</span> <ArrowRight size={12} />
            </a>
          </Reveal>
        </div>

        <div className="q-noscroll -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {PHOTOS.map((p, i) => (
            <Reveal key={p.src} index={i} className="w-[78%] shrink-0 snap-center md:w-auto">
              <figure className="q-photo relative aspect-[4/5] overflow-hidden rounded-[4px] border border-q-line bg-q-raised">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/qman/${p.src}.jpg`}
                  srcSet={`/qman/${p.src}-sm.jpg 640w, /qman/${p.src}.jpg 1200w`}
                  sizes="(min-width: 768px) 33vw, 78vw"
                  alt={p.alt}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[rgba(12,18,32,0.85)] to-transparent px-5 pb-4 pt-12">
                  <span className="font-q-display text-[18px] font-bold">{p.label}</span>
                  <span className="font-q-mono text-[10px] text-q-red">{String(i + 1).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function InfoStrip() {
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);

  useEffect(() => {
    const tick = () => setStatus(openStatus());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  const hours = hoursSummary();
  const item = (label: string, value: React.ReactNode, key: string) => (
    <div key={key} className="flex flex-col gap-1">
      <span className="font-q-mono text-[9px] uppercase tracking-[0.12em] text-q-muted">{label}</span>
      <span className="text-[13px]">{value}</span>
    </div>
  );

  return (
    <div className="border-y border-q-line bg-q-surface px-4 py-5 sm:px-8 lg:px-16">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-6 gap-y-5 md:flex md:flex-wrap md:items-center md:gap-x-12">
        {hours.map((h, i) => item(h.days, h.time, `h${i}`))}
        <span aria-hidden className="hidden h-8 w-px bg-q-line md:block" />
        {item("Adres", "Atatürk Blv. 364/A, Altınordu", "adres")}
        {item(
          "Telefon",
          <a href={`tel:${QMAN.phoneE164}`} className="hover:text-q-red">
            {QMAN.phoneDisplay}
          </a>,
          "tel",
        )}
        <div className="col-span-2 flex items-center gap-2 md:ml-auto">
          <span
            className={`q-pulse inline-block h-2 w-2 rounded-full ${status ? (status.open ? "bg-[#3ddc84]" : "bg-q-red") : "bg-q-subtle"}`}
            aria-hidden
          />
          <span className="font-q-mono text-[11px] text-q-muted">{status ? status.label : " "}</span>
        </div>
      </div>
    </div>
  );
}

function Services({ onPick }: { onPick: (id: string) => void }) {
  return (
    <section id="hizmetler" className="px-4 py-20 sm:px-8 md:py-[100px] lg:px-16" aria-labelledby="hizmetler-baslik">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <Kicker>Hizmetler</Kicker>
            <h2 id="hizmetler-baslik" className="mt-5 font-q-display text-[clamp(40px,4.5vw,60px)] font-bold leading-[1.05]">
              Her hizmet,
              <br />
              <em className="italic text-q-red">özenle yapılır.</em>
            </h2>
          </Reveal>
          <Reveal index={1}>
            <p className="max-w-[300px] text-[13px] leading-[1.7] text-q-muted md:text-right">
              Acele yok, kestirme yok. Her misafirimize aynı zamanı ve aynı dikkati ayırıyoruz.
            </p>
          </Reveal>
        </div>

        <div className="grid gap-px overflow-hidden border border-q-line bg-q-line sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Reveal key={s.id} index={i % 4} className="flex">
              <button
                type="button"
                onClick={() => onPick(s.id)}
                className="q-card group flex w-full flex-col gap-4 border border-transparent bg-q-bg px-7 py-8 text-left hover:bg-q-surface"
              >
                <span className="font-q-mono text-[9px] uppercase tracking-[0.12em] text-q-red">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-q-display text-[21px] font-bold">{s.name}</span>
                <span className="text-[12.5px] leading-[1.7] text-q-muted">{s.description}</span>
                <span className="mt-auto flex items-center justify-between pt-2">
                  <span className="font-q-mono text-[13px] text-q-red">
                    {s.price !== null ? `₺${s.price} · ` : ""}
                    {s.minutes} dk
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] text-q-muted transition-colors group-hover:text-q-fg">
                    Randevu <ArrowRight size={13} />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
          <Reveal index={3} className="flex">
            <div className="flex w-full flex-col justify-between gap-6 bg-q-red-tint px-7 py-8">
              <div>
                <span className="font-q-mono text-[9px] uppercase tracking-[0.12em] text-q-red">Kararsız mısın?</span>
                <p className="mt-4 font-q-display text-[21px] font-bold leading-snug">
                  Ne istediğini bilmiyorsan, <em className="italic text-q-red">birlikte seçelim.</em>
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href={`tel:${QMAN.phoneE164}`}
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-q-fg hover:text-q-red"
                >
                  <Phone size={14} /> {QMAN.phoneDisplay}
                </a>
                <a
                  href={whatsappLink(`Merhaba, ${QMAN.name} hizmetleri hakkında bilgi almak istiyorum.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[13px] text-q-muted hover:text-q-fg"
                >
                  <MessageCircle size={14} /> WhatsApp&apos;tan yaz
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  return (
    <section id="yorumlar" className="px-4 py-20 sm:px-8 md:py-24 lg:px-16" aria-labelledby="yorumlar-baslik">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="text-center">
          <Kicker center>Müşterilerimiz ne diyor</Kicker>
          <h2 id="yorumlar-baslik" className="mt-5 font-q-display text-[clamp(38px,4vw,54px)] font-bold leading-[1.05]">
            <em className="italic text-q-red">Koltuktan</em> gelen sözler.
          </h2>
          <a
            href={QMAN.googleMaps}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 font-q-mono text-[11px] uppercase tracking-[0.1em] text-q-muted hover:text-q-fg"
          >
            Google&apos;da {QMAN.rating.value.toLocaleString("tr-TR")} / 5 · {QMAN.rating.count} yorum <ArrowRight size={12} />
          </a>
        </Reveal>

        <div className="q-noscroll -mx-4 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} index={i} className="w-[85%] shrink-0 snap-center md:w-auto">
              <figure className="q-card flex h-full flex-col rounded-[4px] border border-q-line bg-q-raised p-8">
                <div className="mb-4 flex text-q-red" aria-label="5 üzerinden 5 yıldız">
                  {Array.from({ length: 5 }, (_, k) => (
                    <Star key={k} size={14} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <blockquote className="mb-6 flex-1 font-q-display text-[16px] italic leading-[1.8] text-q-fg/85">“{r.text}”</blockquote>
                <figcaption className="text-[13px]">
                  — <span className="font-semibold">{r.name}</span> <span className="text-[12px] text-q-muted">· Google yorumu</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function InstagramBand() {
  return (
    <section className="q-cta-band px-4 py-20 text-center sm:px-8 lg:px-16">
      <Reveal className="mx-auto max-w-[680px]">
        <p className="font-q-mono text-[11px] tracking-[0.16em] text-white/70">{QMAN.instagramHandle}</p>
        <h2 className="mt-4 font-q-display text-[clamp(40px,5vw,64px)] font-black italic leading-[0.95] text-white">
          Son işlerimiz Instagram&apos;da.
        </h2>
        <p className="mx-auto mb-9 mt-5 max-w-[460px] text-[15px] leading-[1.7] text-white/75">
          Fade&apos;ler, sakal tasarımları, salonumuzdan kareler. Beğendiğin modeli kaydet, randevuna gelirken göster.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={QMAN.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[2px] bg-white px-8 py-[14px] font-q-display text-[15px] font-bold text-q-red transition-colors hover:bg-q-fg"
          >
            <Instagram size={17} /> Takip et
          </a>
          <a
            href="#randevu"
            className="inline-flex items-center gap-2 rounded-[2px] border border-white/40 px-8 py-[14px] text-[13px] text-white transition-colors hover:border-white"
          >
            Randevu al <ArrowRight size={15} />
          </a>
        </div>
      </Reveal>
    </section>
  );
}

function FindUs() {
  const rows: { icon: React.ReactNode; label: string; value: React.ReactNode }[] = [
    { icon: <MapPin size={18} />, label: "Adres", value: QMAN.address.full },
    {
      icon: <Clock size={18} />,
      label: "Çalışma saatleri",
      value: hoursSummary()
        .map((h) => `${h.days}: ${h.time}`)
        .join(" · "),
    },
    {
      icon: <Phone size={18} />,
      label: "Telefon",
      value: (
        <a href={`tel:${QMAN.phoneE164}`} className="hover:text-q-red">
          {QMAN.phoneDisplay}
        </a>
      ),
    },
    {
      icon: <Instagram size={18} />,
      label: "Instagram",
      value: (
        <a href={QMAN.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-q-red">
          {QMAN.instagramHandle}
        </a>
      ),
    },
  ];

  return (
    <section id="ulasim" className="px-4 py-20 sm:px-8 md:py-24 lg:px-16" aria-labelledby="ulasim-baslik">
      <div className="mx-auto grid max-w-[1200px] gap-12 md:grid-cols-2 md:items-center">
        <Reveal>
          <div
            className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-q-line bg-q-raised"
            aria-label="Q Man Hair Club konumunu gösteren harita"
          >
            <iframe
              title={`${QMAN.name} haritası`}
              src={MAPS_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 opacity-90 [filter:grayscale(0.35)_contrast(1.05)]"
            />
            <div className="pointer-events-none absolute bottom-0 left-0 m-4 rounded-[4px] bg-white px-4 py-3 text-[#0c1220] shadow-lg">
              <p className="text-[13px] font-semibold">📍 Atatürk Blv. 364/A</p>
              <p className="text-[11px] text-[#546080]">Karşıyaka · Altınordu / Ordu</p>
            </div>
          </div>
        </Reveal>

        <Reveal index={1} className="flex flex-col gap-7">
          <Kicker>Ulaşım</Kicker>
          <h2 id="ulasim-baslik" className="font-q-display text-[38px] font-bold leading-[1.05]">
            Bizi bulmak <em className="italic text-q-red">çok kolay.</em>
          </h2>
          <dl className="flex flex-col gap-5">
            {rows.map((r) => (
              <div key={r.label} className="flex gap-4">
                <span className="mt-[2px] text-q-red">{r.icon}</span>
                <div>
                  <dt className="font-q-mono text-[9px] uppercase tracking-[0.12em] text-q-muted">{r.label}</dt>
                  <dd className="mt-1 text-[14px] leading-[1.6]">{r.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <a
              href={MAPS_DIRECTIONS}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[2px] border border-q-red px-6 py-[11px] text-[12px] uppercase tracking-[0.1em] text-q-red transition-colors hover:bg-q-red hover:text-white"
            >
              <Navigation size={14} /> Yol tarifi al
            </a>
            <a
              href={QMAN.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[2px] border border-q-line-soft px-6 py-[11px] text-[12px] uppercase tracking-[0.1em] text-q-muted transition-colors hover:border-q-fg hover:text-q-fg"
            >
              Google Haritalar
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const col = (title: string, links: { href: string; label: string; external?: boolean }[]) => (
    <div>
      <p className="font-q-mono text-[9px] uppercase tracking-[0.12em] text-q-fg/30">{title}</p>
      <ul className="mt-4 flex flex-col gap-[10px]">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="text-[12px] text-q-fg/50 transition-colors hover:text-q-fg"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="bg-[hsl(0_0%_5%)] px-4 pb-28 pt-14 sm:px-8 md:pb-8 lg:px-16">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <Wordmark />
            <p className="mt-3 text-[12px] leading-[1.6] text-q-fg/40">{QMAN.address.full}</p>
            <p className="mt-1 font-q-mono text-[10px] text-q-fg/35">
              {hoursSummary()
                .map((h) => `${h.days} ${h.time}`)
                .join(" · ")}
            </p>
            <div className="mt-5 flex gap-4 text-q-fg/40">
              <a href={QMAN.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-q-fg">
                <Instagram size={18} />
              </a>
              <a href={QMAN.googleMaps} target="_blank" rel="noopener noreferrer" aria-label="Google Haritalar" className="hover:text-q-fg">
                <MapPin size={18} />
              </a>
              <a href={`tel:${QMAN.phoneE164}`} aria-label="Telefon" className="hover:text-q-fg">
                <Phone size={18} />
              </a>
            </div>
          </div>
          {col(
            "Hizmetler",
            SERVICES.slice(0, 6).map((s) => ({ href: "#hizmetler", label: s.name })),
          )}
          {col("Ziyaret", [
            { href: "#randevu", label: "Online randevu" },
            { href: "#ulasim", label: "Yol tarifi" },
            { href: `tel:${QMAN.phoneE164}`, label: "Bizi arayın" },
            { href: whatsappLink(`Merhaba ${QMAN.name}!`), label: "WhatsApp", external: true },
          ])}
          {col("Takip et", [
            { href: QMAN.instagram, label: "Instagram", external: true },
            { href: QMAN.googleMaps, label: "Google yorumları", external: true },
          ])}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-q-fg/[0.08] pt-5 font-q-mono text-[10px] text-q-fg/25 sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} {QMAN.name} · Ordu
          </span>
          <span>Erkek kuaförü · Altınordu</span>
        </div>
      </div>
    </footer>
  );
}

/** Telefonda ekranın altında sabit duran hızlı işlem çubuğu */
function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-q-line bg-q-bg/95 backdrop-blur-md md:hidden">
      <a
        href={`tel:${QMAN.phoneE164}`}
        className="flex flex-col items-center gap-1 py-3 text-[10px] uppercase tracking-[0.08em] text-q-muted"
      >
        <Phone size={18} /> Ara
      </a>
      <a
        href={whatsappLink(`Merhaba ${QMAN.name}, randevu almak istiyorum.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-1 py-3 text-[10px] uppercase tracking-[0.08em] text-q-muted"
      >
        <MessageCircle size={18} /> WhatsApp
      </a>
      <a
        href="#randevu"
        className="flex flex-col items-center gap-1 bg-q-red py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-white"
      >
        <CalendarCheck size={18} /> Randevu
      </a>
    </div>
  );
}

export default function QmanSite() {
  const [serviceId, setServiceId] = useState<string | null>(null);

  function pickService(id: string) {
    setServiceId(id);
    document.getElementById("randevu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <InfoStrip />
        <Services onPick={pickService} />
        <Gallery />
        <div className="q-stripe" aria-hidden />
        <Booking serviceId={serviceId} onServiceChange={setServiceId} />
        <Reviews />
        <InstagramBand />
        <FindUs />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
