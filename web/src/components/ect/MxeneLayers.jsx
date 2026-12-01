"use client";

import { useEffect, useRef, useState } from "react";

// The home hero's MXene layers: 28 sheets that breathe and drift, with a
// flash of light passing through every few seconds. Ported line for line from
// the approved design's site.js so the motion matches what the board signed
// off. The static SVG is the server render and the reduced-motion / no-canvas
// fallback; the canvas takes over once mounted.

const VW = 1200;
const VH = 350;
const N = 28;
const TOP = 66;
const BOT = 282;
const GAP = (BOT - TOP) / (N - 1);
const CYCLE = 10.5;
const FLASH = 1.9;

// Seeded random so the drawing is the same on every visit.
function buildLayers() {
  let s = 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const layers = [];
  for (let i = 0; i < N; i++) {
    const rel = (i - (N - 1) / 2) / ((N - 1) / 2);
    layers.push({
      base: TOP + i * GAP,
      p1: rnd() * 6.28,
      p2: rnd() * 6.28,
      a1: 1.2 + rnd() * 1.4,
      a2: 0.4 + rnd() * 0.7,
      rel,
      sp: 0.6 + rnd() * 0.8,
      op: 0.55 + 0.45 * (1 - Math.abs(rel)),
    });
  }
  return layers;
}

function yAt(l, x, t) {
  const fan = Math.pow(Math.max(0, (x - 820) / 380), 1.6);
  const open = 1 + 0.32 * Math.sin(t * 0.4);
  const swell =
    7 *
    Math.sin(x / 230 - t * 0.75 + l.rel * 0.9) *
    (0.6 + 0.4 * Math.sin(t * 0.21));
  return (
    l.base +
    swell +
    l.a1 * 1.6 * Math.sin(x / 140 + l.p1 + t * 0.5 * l.sp) +
    l.a2 * Math.sin(x / 37 + l.p2 - t * 1.1 * l.sp) +
    fan * l.rel * 46 * open
  );
}

const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export default function MxeneLayers() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const pausedRef = useRef(false);
  const btnRef = useRef(null);
  const [paused, setPaused] = useState(false);
  // Set by the effect so the button can pause and resume the running loop.
  const controlRef = useRef({ toggle: () => {} });

  useEffect(() => {
    const cv = canvasRef.current;
    const stage = stageRef.current;
    if (!cv?.getContext || !stage) return undefined;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const L = buildLayers();
    // Swap the static SVG for the canvas. Done on the DOM, as the design's
    // site.js did, rather than through state, so there's no extra render.
    stage.classList.add("is-live");

    let W = 0,
      H = 0,
      dpr = 1,
      sc = 1,
      sx = 1,
      ox = 0;
    const size = () => {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      sc = H / VH;
      sx = sc;
      const vis = W / sc;
      ox = vis < VW ? VW - vis : 0;
      if (vis > VW) {
        sx = W / VW;
        ox = 0;
      }
    };

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.scale(sx, sc);
      ctx.translate(-ox, 0);
      ctx.lineCap = "round";
      const ph = t % CYCLE;
      const fx =
        -340 + ease(Math.max(0, Math.min(1, (ph - 0.4) / FLASH))) * (VW + 380);
      for (let k = 0; k < 2; k++) {
        if (k === 1) {
          if (ph < 0.4 || ph > 0.4 + FLASH) break;
          const g = ctx.createLinearGradient(fx, 0, fx + 320, 0);
          g.addColorStop(0, "rgba(47,164,218,0)");
          g.addColorStop(0.7, "rgba(47,164,218,1)");
          g.addColorStop(1, "rgba(47,164,218,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 1;
        } else {
          ctx.strokeStyle = "#295569";
          ctx.lineWidth = 1.6;
        }
        for (const l of L) {
          if (k === 0) ctx.globalAlpha = l.op;
          ctx.beginPath();
          for (let x = 0; x <= VW; x += 12) {
            const y = yAt(l, x, t);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    let t0 = performance.now();
    let tp = 0;
    let visible = true;
    let raf = 0;
    const loop = (now) => {
      raf = 0;
      if (pausedRef.current || !visible) return;
      draw((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && !pausedRef.current && visible && !reduce)
        raf = requestAnimationFrame(loop);
    };

    size();
    draw(reduce ? 3 : 0);
    const onResize = () => {
      size();
      draw((performance.now() - t0) / 1000);
    };
    window.addEventListener("resize", onResize);
    if (reduce) return () => window.removeEventListener("resize", onResize);

    if (btnRef.current) btnRef.current.hidden = false;
    controlRef.current.toggle = () => {
      pausedRef.current = !pausedRef.current;
      setPaused(pausedRef.current);
      if (pausedRef.current) tp = performance.now();
      else {
        t0 += performance.now() - tp;
        start();
      }
    };

    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver((e) => {
            visible = e[0].isIntersecting;
            start();
          })
        : null;
    io?.observe(stage);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={stageRef} className="layers-stage">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="layers-fallback">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/mxene-layers.svg" alt="" />
      </div>
      {/* Hidden until the animation actually runs (not under reduced motion). */}
      <button
        ref={btnRef}
        hidden
        type="button"
        className={`layers-pause${paused ? " is-paused" : ""}`}
        aria-pressed={paused}
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => controlRef.current.toggle()}
      >
        <span className="ic-pause" aria-hidden="true" />
      </button>
    </div>
  );
}
