"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Kaydırınca bir kez yukarı doğru belirir. */
export function Reveal({
  children,
  index = 0,
  className,
  y = 28,
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.09 }}
    >
      {children}
    </motion.div>
  );
}

/** Bölüm başlıklarının önündeki kırmızı çizgi + küçük etiket */
export function Kicker({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${center ? "justify-center" : ""}`}>
      <motion.span
        aria-hidden
        className="block h-[2px] w-12 bg-q-red"
        style={{ transformOrigin: "left center" }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      <span className="font-q-mono text-[10px] uppercase tracking-[0.16em] text-q-red">{children}</span>
    </div>
  );
}
