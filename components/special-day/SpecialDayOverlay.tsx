"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, type MouseEvent } from "react";
import PlaneSilhouette from "@/components/PlaneSilhouette";
import type { SpecialDay } from "@/lib/special-days";
import Confetti from "./Confetti";

const FLAG_SRC = "/images/ozel-gunler/turk-bayragi.svg";
const ATATURK_SRC = "/images/arsiv/ataturk-etimesgut-1935.png";

const FLIGHT_FORMATION = [
  { left: "50%", top: "50%", width: 56 },
  { left: "calc(50% - 70px)", top: "calc(50% - 26px)", width: 48 },
  { left: "calc(50% + 70px)", top: "calc(50% + 26px)", width: 48 },
];

type SpecialDayOverlayProps = {
  specialDay: SpecialDay;
  year: number;
  count: number;
  onClose: () => void;
};

function WavingFlag() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[min(72vw,560px)]"
      style={{
        perspective: "900px",
        // Gönder yüksekliği bayrak yüksekliğinin 1.18 katı olduğu için
        // kapsayıcı yüksekliği de gönderi içerecek şekilde hesaplanır.
        aspectRatio: "1200 / 944",
      }}
    >
      <span
        className="absolute z-[1] block"
        style={{
          left: "-3px",
          top: 0,
          width: "6px",
          height: "100%",
          borderRadius: "3px",
          background: "linear-gradient(90deg, #d9d9d9, #ffffff, #bdbdbd)",
        }}
      >
        <span
          className="absolute left-1/2 top-0 block rounded-full"
          style={{
            width: "14px",
            height: "14px",
            transform: "translate(-50%, -50%)",
            background: "#E8C46A",
          }}
        />
      </span>

      <div
        className="ks-flag-sway absolute left-0 right-0 overflow-hidden rounded-[6px]"
        style={{
          top: "18px",
          transformOrigin: "left center",
          borderRadius: "6px",
          boxShadow:
            "0 30px 70px -20px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.18)",
        }}
      >
        <Image
          src={FLAG_SRC}
          alt=""
          width={1200}
          height={800}
          unoptimized
          className="block h-auto w-full"
        />
        <span
          className="ks-flag-light pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(0,0,0,.16) 0%, rgba(255,255,255,.16) 22%, rgba(0,0,0,.10) 44%, rgba(255,255,255,.14) 66%, rgba(0,0,0,.16) 88%)",
            backgroundSize: "220% 100%",
            mixBlendMode: "soft-light",
            borderRadius: "6px",
          }}
        />
      </div>
    </div>
  );
}

function Flyover() {
  return (
    <div aria-hidden="true" className="ks-flyover z-[2]">
      {FLIGHT_FORMATION.map((plane, index) => (
        <span
          key={index}
          className="absolute"
          style={{
            left: plane.left,
            top: plane.top,
            transform: "translate(-50%, -50%)",
          }}
        >
          <span
            className="ks-smoke"
            style={{ background: index % 2 === 0 ? "#FF3B47" : "#FFFFFF" }}
          />
          <PlaneSilhouette
            width={plane.width}
            style={{
              opacity: 1,
              filter: "drop-shadow(0 4px 10px rgba(0,0,0,.35))",
            }}
          />
        </span>
      ))}
    </div>
  );
}

function Ribbon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className="absolute left-0 top-0 h-24 w-24"
    >
      <path d="M0 0H34L120 86V120H86L0 34Z" fill="#0A090D" />
    </svg>
  );
}

function Quote({ day }: { day: SpecialDay }) {
  return (
    <div
      className="ks-glass mt-8 px-6 py-5"
      style={{
        background:
          day.tone === "celebrate" ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.04)",
      }}
    >
      <p className="text-[20px] font-extrabold text-white">{day.quote.text}</p>
      <p className="mt-2 text-[13px] font-bold text-white/70">{day.quote.source}</p>
    </div>
  );
}

export default function SpecialDayOverlay({
  specialDay,
  year,
  count,
  onClose,
}: SpecialDayOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `special-day-title-${specialDay.id}`;
  const celebrate = specialDay.tone === "celebrate";
  const isNovember10 = specialDay.id === "10-kasim";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;

      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[60] overflow-y-auto overflow-x-hidden"
      style={{
        background: celebrate
          ? "radial-gradient(120% 90% at 50% 15%, #8E0610 0%, #5E0009 55%, #2A0004 100%)"
          : "linear-gradient(180deg, #0D0B12 0%, #1B1822 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: celebrate ? 0.5 : 1.2 }}
      onClick={handleBackdropClick}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Kapat"
        onClick={onClose}
        className="fixed right-5 top-5 z-30 grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-md transition hover:bg-black/40"
      >
        <X className="h-5 w-5" />
      </button>

      {celebrate ? <Flyover /> : null}
      {celebrate ? <Confetti /> : null}

      <div
        className="relative z-[2] mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-5 py-20 text-center"
        onClick={handleBackdropClick}
      >
        {celebrate ? (
          <>
            <motion.div
              className="flex w-full justify-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <WavingFlag />
            </motion.div>

            <motion.h2
              id={titleId}
              className="mt-10 max-w-3xl font-black leading-[1.02] tracking-[-0.02em] text-white"
              style={{ fontSize: "clamp(34px, 5.5vw, 72px)" }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {specialDay.headline(count)}
            </motion.h2>

            <motion.p
              className="mt-4 text-[15px] font-bold uppercase tracking-[.18em] text-white/80"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {specialDay.subline(year)}
            </motion.p>

            <motion.div
              className="w-full max-w-3xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Quote day={specialDay} />
            </motion.div>
          </>
        ) : (
          <motion.div
            className="flex w-full flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          >
            {isNovember10 ? (
              <div className="relative inline-block">
                <Image
                  src={ATATURK_SRC}
                  alt="Mustafa Kemal Atatürk, Etimesgut, 1935"
                  width={486}
                  height={679}
                  className="rounded-[24px] object-cover"
                  style={{
                    height: "min(48vh, 420px)",
                    width: "auto",
                    maxWidth: "80vw",
                    filter: "grayscale(1) contrast(1.05)",
                  }}
                />
                <Ribbon />
              </div>
            ) : (
              <figure className="flex w-[min(56vw,320px)] flex-col items-center">
                <Image
                  src={FLAG_SRC}
                  alt="Türk bayrağı"
                  width={1200}
                  height={800}
                  className="h-auto w-full rounded-[4px]"
                  style={{
                    objectFit: "cover",
                    opacity: 0.9,
                    filter: "grayscale(.2)",
                  }}
                />
                <span aria-hidden="true" className="mt-4 h-px w-full bg-white/60" />
              </figure>
            )}

            <p
              className="mt-8 font-black leading-none tabular-nums text-white/90"
              style={{ fontSize: "clamp(56px, 9vw, 120px)" }}
            >
              {isNovember10 ? "09.05" : "1915"}
            </p>

            <h2
              id={titleId}
              className="mt-4 max-w-3xl text-center font-bold text-white/90"
              style={{ fontSize: "clamp(22px, 2.6vw, 34px)" }}
            >
              {specialDay.headline(count)}
            </h2>

            <p className="mt-4 text-[15px] font-bold uppercase tracking-[.18em] text-white/70">
              {specialDay.subline(year)}
            </p>

            <div className="w-full max-w-3xl">
              <Quote day={specialDay} />
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
