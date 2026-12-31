import { useMemo } from "react";

const rand = (seed: number) => { let s = seed; return () => { const x = Math.sin(s++ * 12.9898) * 43758.5453; return x - Math.floor(x); }; };

/** A deterministic hill with a conifer line, used as the edge between two parts of a page. */
export function ridgePath(seed: number, trees: boolean, height = 200) {
  const r = rand(seed), W = 1600, step = trees ? 7 : 16;
  const a = r() * 6, b = r() * 6, c = r() * 6;
  const pts: string[] = [];
  for (let x = 0; x <= W; x += step) {
    const hill = height * (0.52 - 0.24 * Math.sin(x / 270 + a) - 0.13 * Math.sin(x / 118 + b) - 0.045 * Math.sin(x / 41 + c));
    if (trees && r() > 0.12) {
      // Three stepped tiers read as a conifer; a plain spike reads as grass.
      const h = 10 + r() * 22, w = step * (0.55 + r() * 0.45), at = (dx: number, dy: number) => `${(x + dx * w).toFixed(1)},${(hill - dy * h).toFixed(1)}`;
      pts.push(at(-1, 0), at(-0.55, 0.36), at(-0.78, 0.34), at(-0.32, 0.68), at(-0.5, 0.66), at(0, 1), at(0.5, 0.66), at(0.32, 0.68), at(0.78, 0.34), at(0.55, 0.36), at(1, 0));
    } else pts.push(`${x},${(hill - r() * 3).toFixed(1)}`);
  }
  return `M0,${height} L${pts.join(" L")} L${W},${height} Z`;
}

export default function Ridge({ seed, color, trees = true, className = "" }: { seed: number; color: string; trees?: boolean; className?: string }) {
  const d = useMemo(() => ridgePath(seed, trees), [seed, trees]);
  return (
    <svg className={`ink-ridge ${className}`} viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} fill={color} />
    </svg>
  );
}
