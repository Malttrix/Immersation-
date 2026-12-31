import { useEffect } from "react";
import { reducedMotion } from "./InkLandscape";

/**
 * Movement for every page. Nothing is ever hidden while it waits: elements are complete in the
 * HTML, and this only adds travel on entry, image drift on scroll and a light tilt under a mouse.
 */
export function useScrollFX(root: React.RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const host = root.current;
    if (!host || reducedMotion()) return;
    const seen = new WeakSet<Element>();
    const enter = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting || seen.has(target)) return;
      seen.add(target); enter.unobserve(target);
      const el = target as HTMLElement;
      if (el.getBoundingClientRect().top < innerHeight * 0.5) return; // already read past
      const ease = "cubic-bezier(0.22,1,0.36,1)";
      if (el.tagName === "H2") el.animate([{ translate: "0 34px", letterSpacing: "0.012em" }, { translate: "0 0", letterSpacing: getComputedStyle(el).letterSpacing }], { duration: 900, easing: ease });
      else {
        const order = Array.prototype.indexOf.call(el.parentElement?.children || [], el) % 4;
        el.animate([{ translate: `0 ${46 + order * 22}px`, rotate: `${(order % 2 ? 1 : -1) * 1.1}deg` }, { translate: "0 0", rotate: "0deg" }], { duration: 900 + order * 110, easing: ease });
      }
    }), { rootMargin: "0px 0px -6% 0px" });

    let drift: HTMLElement[] = [];
    const scan = () => {
      host.querySelectorAll("h2, .grid > .border, .grid > .group, .grid > a, .grid > article").forEach(el => { if (!seen.has(el)) enter.observe(el); });
      drift = Array.from(host.querySelectorAll<HTMLElement>("[data-drift], .overflow-hidden > img"));
    };
    scan();
    let queued = 0;
    const mutation = new MutationObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(scan); });
    mutation.observe(host, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => { frame ||= requestAnimationFrame(() => {
      frame = 0;
      const mid = innerHeight / 2;
      for (const el of drift) {
        const box = (el.parentElement || el).getBoundingClientRect();
        if (box.bottom < -80 || box.top > innerHeight + 80) continue;
        const depth = Number(el.dataset.drift || 0.07);
        el.style.translate = `0 ${((box.top + box.height / 2 - mid) * -depth).toFixed(1)}px`;
        if (!el.dataset.drift) el.style.scale = "1.12";
      }
    }); };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let held: HTMLElement | null = null;
    const release = () => { if (held) { held.style.rotate = ""; held.classList.remove("ix-tilting"); held = null; } };
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>("[data-tilt], .grid > .border, .grid > a.group, .grid > .group.border") || null;
      if (card !== held) release();
      if (!card || !host.contains(card) || card.offsetHeight > 640) return;
      const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      const angle = Math.hypot(x, y) * 5;
      if (card.parentElement) card.parentElement.style.perspective = "1100px";
      card.style.rotate = `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${angle.toFixed(2)}deg`;
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`); card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      card.classList.add("ix-tilting"); held = card;
    };
    if (fine) { host.addEventListener("pointermove", onMove, { passive: true }); host.addEventListener("pointerleave", release); }
    return () => {
      enter.disconnect(); mutation.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(queued); release();
      removeEventListener("scroll", onScroll); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", release);
    };
  }, [key]);
}

/** Calls back with 0..1 as a tall section travels past the viewport. */
export function useSectionProgress(ref: React.RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const read = () => { frame = 0; const b = el.getBoundingClientRect(); onProgress(Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight)))); };
    const queue = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);
}
