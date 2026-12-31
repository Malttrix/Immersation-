import { useId } from "react";

/**
 * The three pillar marks. One family: a plain shape (circle, square, triangle) woven with one rust
 * line and one point of attention, after the interlocking loops of the Immersation logo.
 * Set side by side, the line leaves one mark at the height it enters the next.
 */
export type PillarId = "body" | "tool" | "capital";

export const MARKS: Record<PillarId, { shape: string; line: string; dot: [number, number] }> = {
  body: { shape: "M60 17 A43 43 0 1 1 59.99 17 Z", line: "M0 70 C18 70 26 55 42 58 S64 74 79 65 S102 44 120 44", dot: [60, 39] },
  tool: { shape: "M40 18 H80 Q102 18 102 40 V80 Q102 102 80 102 H40 Q18 102 18 80 V40 Q18 18 40 18 Z", line: "M0 44 H34 C58 44 62 76 86 76 H120", dot: [77, 43] },
  capital: { shape: "M46 23 Q60 1 74 23 L110 81 Q121 101 98 101 H22 Q-1 101 10 81 Z", line: "M0 76 C26 76 40 74 58 62 S92 34 120 20", dot: [60, 39] },
};

export default function PillarMark({ id, size, tone = "ink", echo = false, className = "", title }: { id: PillarId; size?: number; tone?: "ink" | "light"; echo?: boolean; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, "");
  const { shape, line, dot } = MARKS[id];
  const ink = tone === "light" ? "#F4F1EB" : "#1A2F24", rust = tone === "light" ? "#D08F6C" : "#8B5A44";
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={`pmark pmark-${id} ${className}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <defs>
        <clipPath id={`${uid}l`}><rect x="-20" y="-20" width="80" height="160" /></clipPath>
        <clipPath id={`${uid}r`}><rect x="60" y="-20" width="80" height="160" /></clipPath>
        {/* The line passes over the shape on the left and under it on the right. */}
        <mask id={`${uid}s`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><rect x="-20" y="-20" width="160" height="160" fill="#fff" /><path d={line} fill="none" stroke="#000" strokeWidth="17" clipPath={`url(#${uid}l)`} /></mask>
        <mask id={`${uid}n`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><rect x="-20" y="-20" width="160" height="160" fill="#fff" /><path d={shape} fill="none" stroke="#000" strokeWidth="17" clipPath={`url(#${uid}r)`} /></mask>
      </defs>
      {echo && [1.24, 1.48, 1.74].map((s, i) => <g key={s} className="pmark-echo" style={{ animationDelay: `${i * 0.5}s` }}><path d={shape} fill="none" stroke={ink} strokeWidth={0.7 / s} opacity={0.42 - i * 0.12} transform={`translate(60 ${id === "capital" ? 66 : 60}) scale(${s}) translate(-60 ${id === "capital" ? -66 : -60})`} /></g>)}
      <g mask={`url(#${uid}s)`}><path className="pmark-shape" d={shape} fill="none" stroke={ink} strokeWidth="9" /></g>
      <g mask={`url(#${uid}n)`}><path className="pmark-line" d={line} pathLength={1} fill="none" stroke={rust} strokeWidth="9" strokeLinecap="round" /></g>
      <circle className="pmark-dot" cx={dot[0]} cy={dot[1]} r="6.5" fill={rust} />
    </svg>
  );
}
