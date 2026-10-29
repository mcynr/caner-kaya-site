"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getSpecialDay,
  parsePreviewDate,
  type SpecialDay,
} from "@/lib/special-days";
import SpecialDayOverlay from "./SpecialDayOverlay";

const MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

type CurrentSpecialDay = {
  day: SpecialDay;
  year: number;
  count: number;
};

export default function SpecialDayLauncher() {
  const [today, setToday] = useState<CurrentSpecialDay | null>(null);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => {
      const params = new URLSearchParams(window.location.search);
      const previewDate = parsePreviewDate(params.get("ozelgun"));
      const next = getSpecialDay(previewDate ?? new Date());
      setToday(next);
      if (!next) setOpen(false);
    };

    update();
    const interval = window.setInterval(update, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    window.requestAnimationFrame(() => buttonRef.current?.focus());
  }, []);

  if (!today) return null;

  const { day, year, count } = today;
  const celebrate = day.tone === "celebrate";

  return (
    <>
      <motion.button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="ks-glass fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full py-2 pl-2 pr-5 text-left text-[#F7F1EA]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {celebrate ? (
          <Image
            src="/images/ozel-gunler/turk-bayragi.svg"
            alt=""
            width={36}
            height={24}
            className="h-6 w-9 rounded-[4px] object-cover"
          />
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 36 24"
            className="h-6 w-9"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M13 9 7 4.5v15l6-4.5Z"
              fill="#0A090D"
              stroke="rgba(255,255,255,.45)"
              strokeWidth="0.8"
            />
            <path
              d="M23 9l6-4.5v15l-6-4.5Z"
              fill="#0A090D"
              stroke="rgba(255,255,255,.45)"
              strokeWidth="0.8"
            />
            <path
              d="m13 9 5-2.5L23 9l-5 3Z"
              fill="#0A090D"
              stroke="rgba(255,255,255,.45)"
              strokeWidth="0.8"
            />
          </svg>
        )}

        <span className="flex flex-col leading-tight">
          <span className="text-[11px] font-extrabold uppercase tracking-[.16em] text-[#FFB37A]">
            Bugün
          </span>
          <span className="max-w-[230px] truncate text-[14px] font-extrabold sm:max-w-none">
            {day.day} {MONTHS[day.month - 1]} · {day.name}
          </span>
        </span>

        {celebrate ? (
          <span
            aria-hidden="true"
            className="ks-special-ring pointer-events-none absolute inset-0 rounded-full"
          />
        ) : null}
      </motion.button>

      {open ? (
        <SpecialDayOverlay
          specialDay={day}
          year={year}
          count={count}
          onClose={close}
        />
      ) : null}
    </>
  );
}
