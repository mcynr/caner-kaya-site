"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HERITAGE_PHOTOS } from "@/content/heritage";

const MILESTONES = [
  {
    year: "1925",
    text: "Türk Tayyare Cemiyeti kuruldu; bugünkü Türk Hava Kurumu'nun temeli.",
  },
  {
    year: "1935",
    text: "Türkkuşu açıldı; gençler planör ve uçuş eğitimine başladı.",
  },
  {
    year: "1937",
    text: "Sabiha Gökçen, dünyanın ilk kadın savaş pilotu oldu.",
  },
];

const CARD_GAP = 16;

export default function HeritageSection() {
  const stripRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  function scrollByCard(direction: 1 | -1) {
    const strip = stripRef.current;
    if (!strip) return;

    const card = strip.querySelector<HTMLElement>("[data-heritage-card]");
    const amount = (card?.offsetWidth ?? 320) + CARD_GAP;

    strip.scrollBy({
      left: direction * amount,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByCard(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByCard(1);
    }
  }

  return (
    <section id="oncular" className="mx-auto max-w-6xl px-6 py-20">
      <p className="ks-kicker">Göklerin öncüleri</p>
      <h2 className="ks-display mt-4 text-[clamp(40px,6vw,88px)]">
        Gökyüzüne
        <br />
        <span className="italic text-[#FFB37A]">yol açanlar.</span>
      </h2>

      {/* Alıntı */}
      <figure className="ks-glass mt-10 max-w-3xl p-8 md:p-12">
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M5 24.2C5 16.8 8.7 12 15.5 9.3l2.3 4.4c-3.7 1.9-5.6 4-6 6.7.6-.2 1.2-.3 1.9-.3 3.3 0 5.7 2.4 5.7 5.9 0 3.5-2.7 6.1-6.2 6.1C8.8 32.1 5 28.8 5 24.2Z"
            fill="#FFB37A"
          />
          <path
            d="M21.8 24.2c0-7.4 3.7-12.2 10.5-14.9l2.3 4.4c-3.7 1.9-5.6 4-6 6.7.6-.2 1.2-.3 1.9-.3 3.3 0 5.7 2.4 5.7 5.9 0 3.5-2.7 6.1-6.2 6.1-4.4 0-8.2-3.3-8.2-7.9Z"
            fill="#FFB37A"
          />
        </svg>
        <blockquote className="mt-4">
          <p className="ks-display text-[clamp(32px,4.5vw,64px)] tracking-[-0.02em]">
            İstikbal göklerdedir.
          </p>
        </blockquote>
        <figcaption className="mt-4 text-[15px] font-bold text-white/70">
          — Mustafa Kemal Atatürk
        </figcaption>
      </figure>

      {/* Kısa bilgi kartları */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {MILESTONES.map((milestone) => (
          <article key={milestone.year} className="ks-glass p-6">
            <p className="text-[44px] font-black leading-none text-[#FFB37A]">
              {milestone.year}
            </p>
            <p className="mt-4 text-[15px] font-medium leading-relaxed text-white/85">
              {milestone.text}
            </p>
          </article>
        ))}
      </div>

      {/* Fotoğraf şeridi */}
      <div className="mt-14 flex items-center gap-3">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Önceki fotoğraflar"
          className="ks-glass grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#F7F1EA] transition hover:scale-105"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          ref={stripRef}
          role="region"
          aria-label="Arşiv fotoğrafları"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="ks-archive-strip flex min-w-0 flex-1 gap-4 pb-2"
        >
          {HERITAGE_PHOTOS.map((photo, index) => (
            <motion.article
              key={photo.src}
              data-heritage-card
              className="group ks-glass shrink-0 snap-start p-3"
              style={{ width: "clamp(240px, 28vw, 360px)" }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: reducedMotion ? 0 : 0.7,
                delay: reducedMotion ? 0 : index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[20px]">
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1 }}
                  whileInView={reducedMotion ? { scale: 1 } : { scale: 1.08 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={
                    reducedMotion ? { duration: 0 } : { duration: 14, ease: "easeOut" }
                  }
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width:768px) 80vw, 360px"
                    className="object-cover transition-transform duration-[800ms] ease-out group-hover:scale-110 motion-reduce:transform-none"
                    style={{
                      filter: "grayscale(.15) sepia(.12) contrast(1.05)",
                      objectPosition: "center 30%",
                    }}
                  />
                </motion.div>
              </div>

              <div className="px-2 pb-2 pt-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFB37A]">
                  {photo.year}
                </p>
                <p className="mt-2 text-[15px] font-bold leading-snug">{photo.caption}</p>
                <a
                  href={photo.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-white/65 underline-offset-4 hover:text-white/80 hover:underline"
                >
                  Kaynak: Wikimedia Commons ↗
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Sonraki fotoğraflar"
          className="ks-glass grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#F7F1EA] transition hover:scale-105"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-6 text-xs font-medium text-white/65">
        Fotoğraflar Wikimedia Commons&apos;tan alınmıştır ve kamu malıdır.
      </p>
    </section>
  );
}
