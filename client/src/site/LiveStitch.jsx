// Embroidery that is sewn in front of the visitor, thread by thread, on a velvet cloth in a wooden hoop.
// Only the new stitches are drawn in each frame, so it stays light however rich the design is.
import { useEffect, useId, useRef } from "react";
import { design as stitchesOf, sew } from "./stitches.js";

const SEWING = 11000, RESTING = 9000, CLOTH = 0.875; // the cloth's share of the picture

export default function LiveStitch({ design = "peacock", live, className = "size-20 sm:size-24" }) {
  const id = useId(), box = useRef(null), canvas = useRef(null), needle = useRef(null);

  useEffect(() => {
    const host = box.current, c = canvas.current, ctx = c.getContext?.("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;
    const list = stitchesOf(design), moving = live && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;
    let frame = 0, last = 0, clock = 0, sewn = 0, size = 0, fade = "1", pin = "0", visible = false;
    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      const unit = c.width / 200;
      ctx.setTransform(unit * CLOTH, 0, 0, unit * CLOTH, c.width / 2, c.width / 2);
      sewn = 0;
    };
    const sewTo = (count) => { while (sewn < count) sew(ctx, list[sewn++]); };
    const fit = () => {
      size = host.clientWidth;
      if (!size) return;
      c.width = c.height = Math.round(size * Math.min(2, window.devicePixelRatio || 1));
      const done = moving ? sewn : list.length;
      clear();
      sewTo(done);
    };
    fit();
    const sizes = "ResizeObserver" in window ? new ResizeObserver(() => host.clientWidth !== size && fit()) : null;
    sizes?.observe(host);
    if (!moving) return () => sizes?.disconnect();

    const step = (time) => {
      clock += Math.min(400, last ? time - last : 0);
      last = time;
      if (clock > SEWING + RESTING) { clock = 0; clear(); }
      const share = Math.min(1, clock / SEWING);
      sewTo(Math.floor(share * list.length));
      const nextFade = clock > SEWING + RESTING - 900 ? "0" : "1"; // fade before starting again
      if (nextFade !== fade) { fade = nextFade; c.style.opacity = fade; }
      const now = share < 1 && list[sewn]?.b;
      const nextPin = now ? "1" : "0";
      if (nextPin !== pin) { pin = nextPin; needle.current.style.opacity = pin; }
      if (now) needle.current.style.transform = `translate(${size * (0.5 + (now[0] * CLOTH) / 200)}px, ${size * (0.5 + (now[1] * CLOTH) / 200)}px)`;
      frame = requestAnimationFrame(step);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(step); // rests while out of sight or the tab is in the background
    };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); });
    seen.observe(host);
    document.addEventListener("visibilitychange", play);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); sizes?.disconnect(); document.removeEventListener("visibilitychange", play); };
  }, [design, live]);

  return (
    <div ref={box} aria-hidden="true" className={`relative aspect-square shrink-0 ${className}`}>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <radialGradient id={`${id}velvet`} cx="0.4" cy="0.35" r="0.75"><stop offset="0%" stopColor="#4a1942" /><stop offset="60%" stopColor="#240b2b" /><stop offset="100%" stopColor="#0d0313" /></radialGradient>
          <linearGradient id={`${id}wood`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#f0c987" /><stop offset="28%" stopColor="#a8692a" /><stop offset="52%" stopColor="#d9a35c" /><stop offset="76%" stopColor="#7c4a17" /><stop offset="100%" stopColor="#c08a45" /></linearGradient>
          <linearGradient id={`${id}brass`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fef3c7" /><stop offset="100%" stopColor="#92650f" /></linearGradient>
          <pattern id={`${id}weave`} width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 0H2.4M0 0V2.4" stroke="#fff" strokeOpacity="0.05" strokeWidth="0.8" /></pattern>
        </defs>
        <rect x="-13" y="-103" width="26" height="9" rx="2.5" fill={`url(#${id}brass)`} />
        <rect x="-4" y="-106" width="8" height="6" rx="2" fill={`url(#${id}brass)`} />
        <circle cy="3" r="97" fill="#000" opacity="0.28" />
        <circle r="97" fill={`url(#${id}wood)`} />
        {[95, 92.5, 90.5].map((r) => <circle key={r} r={r} fill="none" stroke="#4a2a0a" strokeOpacity="0.28" strokeWidth="0.5" />)}
        <circle r="89" fill={`url(#${id}velvet)`} stroke="#3b2007" strokeWidth="2" />
        <circle r="89" fill={`url(#${id}weave)`} />
        <circle r="87" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="3" />
      </svg>
      <canvas ref={canvas} className="absolute inset-0 size-full transition-opacity duration-700" />
      {live && (
        <div ref={needle} className="pointer-events-none absolute top-0 left-0 opacity-0">
          <svg viewBox="0 0 40 40" className="absolute bottom-0 left-0 size-10">
            <path d="M0 40 L30 6" stroke="#f1f5f9" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="28" cy="8.3" rx="2.6" ry="0.9" transform="rotate(-48 28 8.3)" fill="#475569" />
            <path d="M28 8 C40 0 40 22 30 26" fill="none" stroke="#fbbf24" strokeWidth="1" />
          </svg>
        </div>
      )}
    </div>
  );
}
