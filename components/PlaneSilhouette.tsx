import type { CSSProperties } from "react";

type PlaneSilhouetteProps = {
  width: number;
  className?: string;
  style?: CSSProperties;
};

/** Gökyüzündeki ve özel gün geçişindeki ortak uçak silueti. */
export default function PlaneSilhouette({ width, className, style }: PlaneSilhouetteProps) {
  return (
    <svg
      width={width}
      viewBox="0 0 120 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: "block",
        opacity: 0.85,
        height: "auto",
        filter: "drop-shadow(0 0 6px rgba(255,200,160,.45))",
        ...style,
      }}
      aria-hidden="true"
    >
      {/* Gövde */}
      <path
        d="M6 26C20 22 40 20 74 19C92 18.5 106 21 116 24C106 26 92 27.5 74 27C40 26.5 20 28 6 26Z"
        fill="#FFF4EA"
      />
      {/* Üst kanat */}
      <path d="M46 25L58 7L66 7L60 25Z" fill="#FFF4EA" />
      {/* Alt kanat */}
      <path d="M52 26L60 37L67 37L62 26Z" fill="#FFF4EA" />
      {/* Kuyruk */}
      <path d="M10 24L4 8L13 7L24 24Z" fill="#FFF4EA" />
      {/* Yatay dengeleyici */}
      <path d="M18 25L12 33L20 33L26 25Z" fill="#FFF4EA" />
    </svg>
  );
}
