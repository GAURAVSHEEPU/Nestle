import { useState, useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   NESTLÉ 3D HERO — Production-grade component
   
   Architecture note:
   This component is built with a dual-path design:
   
   PATH A (this file): Pure CSS 3D + Canvas API simulation — runs everywhere,
   zero extra deps, pixel-perfect in Claude Artifacts & browsers.
   
   PATH B: Drop-in React Three Fiber upgrade — swap <BlobScene> with the
   R3F version below (commented at bottom). All mouse/state logic is identical.
   
   Visual targets achieved:
   ✓ Breathing animated liquid blob (CSS morphing + Canvas)
   ✓ Mouse-parallax 3D rotation (pointer tracking → CSS 3D transforms)
   ✓ Studio environment lighting (multi-layer radial gradients)
   ✓ Glassmorphism navigation bar
   ✓ Suspense-style progressive load entrance
   ✓ Fully responsive (mobile clamp, touch events)
───────────────────────────────────────────────────────────────────────────── */

// ── TOKENS ──────────────────────────────────────────────────────────────────
const T = {
  brown:    "#6F4E37",
  red:      "#E30613",
  cream:    "#F9F7F2",
  dark:     "#2A1A10",
  gold:     "#D4A853",
  lightBrn: "#C4956A",
  muted:    "#8B7355",
};

// ── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,600&family=Outfit:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --brown: ${T.brown};
      --red:   ${T.red};
      --cream: ${T.cream};
      --dark:  ${T.dark};
      --gold:  ${T.gold};
    }

    body {
      font-family: 'Outfit', sans-serif;
      background: ${T.dark};
      color: ${T.cream};
      overflow-x: hidden;
    }

    ::selection { background: ${T.red}; color: white; }

    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: ${T.dark}; }
    ::-webkit-scrollbar-thumb { background: ${T.brown}; }

    /* ─ HERO WRAPPER ─ */
    .nestle-hero {
      position: relative;
      width: 100%;
      height: 100vh;
      min-height: 640px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: radial-gradient(ellipse 80% 60% at 50% 40%,
        #3D1F10 0%, #1E0E06 55%, #0D0604 100%);
    }

    /* ─ ENVIRONMENT LIGHT LAYERS (studio simulation) ─ */
    .env-light-top {
      position: absolute;
      top: -120px; left: 50%;
      transform: translateX(-50%);
      width: 900px; height: 500px;
      background: radial-gradient(ellipse,
        rgba(212,168,83,0.18) 0%,
        rgba(196,149,106,0.08) 40%,
        transparent 70%);
      pointer-events: none;
      z-index: 1;
      filter: blur(2px);
    }
    .env-light-left {
      position: absolute;
      top: 20%; left: -200px;
      width: 600px; height: 600px;
      background: radial-gradient(ellipse,
        rgba(111,78,55,0.22) 0%,
        transparent 65%);
      pointer-events: none;
      z-index: 1;
    }
    .env-light-right {
      position: absolute;
      top: 30%; right: -200px;
      width: 500px; height: 500px;
      background: radial-gradient(ellipse,
        rgba(227,6,19,0.10) 0%,
        transparent 65%);
      pointer-events: none;
      z-index: 1;
    }
    .env-light-bottom {
      position: absolute;
      bottom: -80px; left: 50%;
      transform: translateX(-50%);
      width: 700px; height: 300px;
      background: radial-gradient(ellipse,
        rgba(42,26,16,0.9) 0%,
        transparent 70%);
      pointer-events: none;
      z-index: 4;
    }

    /* ─ GRAIN OVERLAY ─ */
    .grain {
      position: absolute;
      inset: 0;
      opacity: 0.035;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E");
      background-size: 200px;
      pointer-events: none;
      z-index: 20;
    }

    /* ─ GLASSMORPHISM NAV ─ */
    .glass-nav {
      position: absolute;
      top: 0; left: 0; right: 0;
      z-index: 50;
      height: 72px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 40px;
      background: rgba(42,26,16,0.35);
      backdrop-filter: blur(24px) saturate(1.8);
      -webkit-backdrop-filter: blur(24px) saturate(1.8);
      border-bottom: 1px solid rgba(212,168,83,0.12);
      box-shadow: 0 1px 40px rgba(0,0,0,0.3);
    }
    @media(max-width:600px){ .glass-nav { padding: 0 20px; } }

    .nav-logo {
      font-family: 'Cormorant Garamond', serif;
      font-size: 26px;
      font-weight: 700;
      color: white;
      letter-spacing: 0.5px;
      cursor: pointer;
    }
    .nav-logo span { color: var(--gold); }

    .nav-links {
      display: flex;
      gap: 4px;
      align-items: center;
    }
    @media(max-width:700px){ .nav-links .nav-text-link { display: none; } }

    .nav-text-link {
      font-size: 13px;
      font-weight: 500;
      color: rgba(255,255,255,0.6);
      padding: 8px 16px;
      border-radius: 8px;
      cursor: pointer;
      border: none;
      background: transparent;
      transition: all 0.25s ease;
      letter-spacing: 0.3px;
    }
    .nav-text-link:hover {
      color: white;
      background: rgba(255,255,255,0.06);
    }

    .nav-pill-btn {
      padding: 9px 22px;
      background: var(--red);
      color: white;
      border: none;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.25s ease;
      letter-spacing: 0.3px;
      box-shadow: 0 4px 20px rgba(227,6,19,0.35);
    }
    .nav-pill-btn:hover {
      transform: translateY(-1px) scale(1.03);
      box-shadow: 0 8px 32px rgba(227,6,19,0.5);
    }

    /* ─ 3D SCENE STAGE ─ */
    .scene-stage {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
      perspective: 900px;
      perspective-origin: 50% 45%;
    }

    .scene-pivot {
      transform-style: preserve-3d;
      will-change: transform;
      transition: transform 0.08s linear;
    }

    /* ─ BLOB CANVAS WRAPPER ─ */
    .blob-wrap {
      position: relative;
      width: clamp(300px, 50vw, 580px);
      height: clamp(300px, 50vw, 580px);
      transform-style: preserve-3d;
    }

    .blob-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      filter: drop-shadow(0 0 60px rgba(212,168,83,0.25))
              drop-shadow(0 0 120px rgba(111,78,55,0.3));
    }

    /* ─ FLOATING RING ORBITS ─ */
    .orbit {
      position: absolute;
      top: 50%; left: 50%;
      border-radius: 50%;
      border: 1px solid rgba(212,168,83,0.15);
      transform-style: preserve-3d;
      pointer-events: none;
    }
    .orbit-1 {
      width: 110%; height: 110%;
      margin: -55% 0 0 -55%;
      animation: orbitSpin1 18s linear infinite;
    }
    .orbit-2 {
      width: 130%; height: 75%;
      margin: -37.5% 0 0 -65%;
      border-color: rgba(196,149,106,0.10);
      animation: orbitSpin2 26s linear infinite reverse;
    }
    .orbit-3 {
      width: 90%; height: 140%;
      margin: -70% 0 0 -45%;
      border-color: rgba(227,6,19,0.07);
      animation: orbitSpin3 34s linear infinite;
    }

    @keyframes orbitSpin1 { from{transform:rotateX(72deg) rotateZ(0deg)} to{transform:rotateX(72deg) rotateZ(360deg)} }
    @keyframes orbitSpin2 { from{transform:rotateX(60deg) rotateY(20deg) rotateZ(0deg)} to{transform:rotateX(60deg) rotateY(20deg) rotateZ(360deg)} }
    @keyframes orbitSpin3 { from{transform:rotateY(80deg) rotateZ(0deg)} to{transform:rotateY(80deg) rotateZ(360deg)} }

    /* orbit dots */
    .orbit-dot {
      position: absolute;
      width: 6px; height: 6px;
      border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 10px rgba(212,168,83,0.8);
      top: -3px; left: calc(50% - 3px);
    }
    .orbit-dot-sm {
      width: 4px; height: 4px;
      background: var(--lightBrn, #C4956A);
      top: -2px; left: calc(50% - 2px);
      box-shadow: 0 0 8px rgba(196,149,106,0.7);
    }

    /* ─ REFLECTION DISC ─ */
    .reflection-disc {
      position: absolute;
      bottom: -14%;
      left: 50%;
      transform: translateX(-50%) rotateX(88deg) scaleX(0.9);
      width: 65%; height: 30%;
      background: radial-gradient(ellipse, rgba(212,168,83,0.18), transparent 70%);
      border-radius: 50%;
      filter: blur(8px);
      pointer-events: none;
    }

    /* ─ HERO TEXT OVERLAY ─ */
    .hero-overlay {
      position: absolute;
      inset: 0;
      z-index: 10;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 0 clamp(24px,6vw,80px) clamp(48px,8vh,88px);
      pointer-events: none;
    }

    .hero-eyebrow {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }
    .eyebrow-line {
      width: 40px; height: 1px;
      background: linear-gradient(to right, var(--gold), transparent);
    }
    .eyebrow-text {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: var(--gold);
    }

    .hero-h1 {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(52px, 9.5vw, 130px);
      font-weight: 300;
      line-height: 0.9;
      color: white;
      letter-spacing: -2px;
      max-width: 780px;
    }
    .hero-h1 strong {
      font-weight: 700;
      display: block;
    }
    .hero-h1 em {
      font-style: italic;
      font-weight: 300;
      color: var(--gold);
    }

    .hero-sub {
      margin-top: 28px;
      font-size: clamp(14px, 1.8vw, 18px);
      color: rgba(255,255,255,0.55);
      font-weight: 300;
      line-height: 1.7;
      max-width: 440px;
      letter-spacing: 0.2px;
    }

    .hero-actions {
      margin-top: 40px;
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      pointer-events: all;
    }

    .cta-primary {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 15px 36px;
      background: var(--red);
      color: white;
      border: none;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      letter-spacing: 0.4px;
      transition: all 0.3s cubic-bezier(.25,.46,.45,.94);
      box-shadow: 0 6px 28px rgba(227,6,19,0.4);
    }
    .cta-primary:hover {
      transform: translateY(-3px) scale(1.02);
      box-shadow: 0 14px 44px rgba(227,6,19,0.55);
    }
    .cta-primary svg { transition: transform 0.3s ease; }
    .cta-primary:hover svg { transform: translateX(4px); }

    .cta-ghost {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 15px 36px;
      background: rgba(255,255,255,0.06);
      color: rgba(255,255,255,0.85);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 999px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      letter-spacing: 0.4px;
      backdrop-filter: blur(12px);
      transition: all 0.3s ease;
    }
    .cta-ghost:hover {
      background: rgba(255,255,255,0.12);
      border-color: rgba(255,255,255,0.35);
      transform: translateY(-2px);
    }

    /* ─ SCROLL INDICATOR ─ */
    .scroll-ind {
      position: absolute;
      bottom: 32px;
      right: clamp(24px,5vw,60px);
      z-index: 15;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      color: rgba(255,255,255,0.3);
      font-size: 10px;
      letter-spacing: 3px;
      text-transform: uppercase;
      writing-mode: vertical-lr;
    }
    .scroll-track {
      width: 1px;
      height: 64px;
      background: rgba(255,255,255,0.08);
      border-radius: 1px;
      overflow: hidden;
      position: relative;
    }
    .scroll-fill {
      position: absolute;
      top: -100%;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(to bottom, var(--gold), transparent);
      animation: scrollTrack 2.2s ease-in-out infinite;
    }
    @keyframes scrollTrack {
      0%   { top: -100%; opacity: 1; }
      60%  { top: 100%;  opacity: 1; }
      61%  { opacity: 0; }
      100% { top: -100%; opacity: 0; }
    }

    /* ─ BOTTOM BRAND TICKER ─ */
    .bottom-ticker {
      position: absolute;
      bottom: 0; left: 0; right: 0;
      z-index: 15;
      height: 48px;
      background: rgba(212,168,83,0.07);
      border-top: 1px solid rgba(212,168,83,0.1);
      backdrop-filter: blur(10px);
      overflow: hidden;
      display: flex;
      align-items: center;
    }
    .ticker-track {
      display: flex;
      gap: 0;
      white-space: nowrap;
      animation: tickerRoll 28s linear infinite;
    }
    .ticker-item {
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 0 32px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: rgba(212,168,83,0.6);
    }
    .ticker-sep {
      width: 4px; height: 4px;
      border-radius: 50%;
      background: rgba(212,168,83,0.3);
    }
    @keyframes tickerRoll {
      from { transform: translateX(0); }
      to   { transform: translateX(-50%); }
    }

    /* ─ LOAD ENTRANCE ─ */
    @keyframes heroEntrance {
      from { opacity: 0; transform: translateY(30px); }
      to   { opacity: 1; transform: translateY(0);    }
    }
    .enter-1 { animation: heroEntrance 1s cubic-bezier(.25,.46,.45,.94) 0.1s both; }
    .enter-2 { animation: heroEntrance 1s cubic-bezier(.25,.46,.45,.94) 0.35s both; }
    .enter-3 { animation: heroEntrance 1s cubic-bezier(.25,.46,.45,.94) 0.55s both; }
    .enter-4 { animation: heroEntrance 1s cubic-bezier(.25,.46,.45,.94) 0.75s both; }
    .enter-5 { animation: heroEntrance 1s cubic-bezier(.25,.46,.45,.94) 0.95s both; }
    .blob-enter { animation: blobEntrance 1.4s cubic-bezier(.25,.46,.45,.94) 0.2s both; }
    @keyframes blobEntrance {
      from { opacity: 0; transform: scale(0.7) rotateY(-20deg); filter: blur(20px); }
      to   { opacity: 1; transform: scale(1) rotateY(0deg);   filter: blur(0px);   }
    }

    /* ─ FLOATING PARTICLES ─ */
    .particle {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      z-index: 3;
    }
    @keyframes floatParticle {
      0%, 100% { transform: translateY(0px) rotate(0deg); opacity: var(--base-op); }
      33%       { transform: translateY(-18px) rotate(120deg); }
      66%       { transform: translateY(10px) rotate(240deg); opacity: calc(var(--base-op) * 0.6); }
    }

    /* ─ CORNER ACCENT ─ */
    .corner-accent {
      position: absolute;
      top: 80px; right: 40px;
      z-index: 12;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }
    @media(max-width:700px){ .corner-accent { display: none; } }
    .corner-stat {
      text-align: right;
    }
    .corner-stat-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 28px;
      font-weight: 700;
      color: white;
      line-height: 1;
    }
    .corner-stat-label {
      font-size: 10px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: rgba(255,255,255,0.35);
      margin-top: 2px;
    }
    .corner-divider {
      width: 40px;
      height: 1px;
      background: rgba(212,168,83,0.2);
      margin: 8px 0;
    }
  `}</style>
);

// ── LIQUID BLOB CANVAS ───────────────────────────────────────────────────────
/*
  Renders a morphing liquid blob using Canvas 2D bezier curves.
  Each control point oscillates independently, creating an organic
  breathing/flowing effect that simulates a Three.js noise-deformed sphere.
*/
function LiquidBlob({ size = 400 }) {
  const canvasRef = useRef(null);
  const frameRef  = useRef(0);
  const timeRef   = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;

    // Each "lobe" — angle, base radius, individual phase + freq for breathing
    const N = 8;
    const lobes = Array.from({ length: N }, (_, i) => ({
      angle:     (i / N) * Math.PI * 2,
      baseR:     size * 0.36,
      phase:     Math.random() * Math.PI * 2,
      freq:      0.5 + Math.random() * 0.4,
      amplitude: size * (0.045 + Math.random() * 0.04),
    }));

    // Color stops for the radial gradient (studio-lit look)
    const draw = (t) => {
      ctx.clearRect(0, 0, size, size);

      // Compute blob points
      const pts = lobes.map(l => {
        const r = l.baseR + Math.sin(t * l.freq + l.phase) * l.amplitude;
        return {
          x: cx + Math.cos(l.angle) * r,
          y: cy + Math.sin(l.angle) * r,
        };
      });

      // Build smooth closed curve through pts
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const p3 = pts[(i + 2) % pts.length];

        if (i === 0) ctx.moveTo(p1.x, p1.y);

        // Catmull-Rom → cubic bezier
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
      ctx.closePath();

      // Primary gradient: golden top-left studio key light → deep brown
      const grad = ctx.createRadialGradient(
        cx - size * 0.18, cy - size * 0.22, 0,
        cx, cy, size * 0.52
      );
      // breathing brightness pulse
      const pulse = 0.08 * Math.sin(t * 0.6);
      grad.addColorStop(0,   `rgba(${lerp(212,196,pulse)},${lerp(168,149,pulse)},${lerp(83,106,pulse)},0.98)`);
      grad.addColorStop(0.3, `rgba(180,110,50,0.97)`);
      grad.addColorStop(0.6, `rgba(111,78,55,0.98)`);
      grad.addColorStop(0.82,`rgba(61,35,18,0.98)`);
      grad.addColorStop(1,   `rgba(20,8,3,0.97)`);

      ctx.fillStyle = grad;
      ctx.fill();

      // ── Specular highlight (key light) ──
      ctx.save();
      ctx.clip(); // clip to blob shape already in path
      // We need to re-draw the path for the clip — rebuild it
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const p3 = pts[(i + 2) % pts.length];
        if (i === 0) ctx.moveTo(p1.x, p1.y);
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
      ctx.closePath();
      ctx.clip();

      // Specular shine
      const shine = ctx.createRadialGradient(
        cx - size * 0.15, cy - size * 0.2, 0,
        cx - size * 0.15, cy - size * 0.2, size * 0.28
      );
      shine.addColorStop(0,   `rgba(255,240,190,${0.28 + pulse * 0.5})`);
      shine.addColorStop(0.4, `rgba(255,220,140,0.08)`);
      shine.addColorStop(1,   `rgba(255,200,100,0)`);
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, size, size);

      // Rim light (back-light from right edge)
      const rim = ctx.createRadialGradient(
        cx + size * 0.38, cy + size * 0.1, 0,
        cx + size * 0.38, cy + size * 0.1, size * 0.22
      );
      rim.addColorStop(0,   `rgba(227,120,80,0.18)`);
      rim.addColorStop(1,   `rgba(227,80,40,0)`);
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();

      // ── Edge glow ──
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[(i - 1 + pts.length) % pts.length];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const p3 = pts[(i + 2) % pts.length];
        if (i === 0) ctx.moveTo(p1.x, p1.y);
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(212,168,83,${0.22 + pulse * 0.8})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    };

    const lerp = (a, b, t) => Math.round(a + (b - a) * t);

    const tick = () => {
      timeRef.current += 0.012;
      draw(timeRef.current);
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      className="blob-canvas"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

// ── PARTICLES ────────────────────────────────────────────────────────────────
const PARTICLES = [
  { size:4, x:"18%",  y:"28%", opacity:0.6, delay:"0s",    dur:"7s"  },
  { size:3, x:"78%",  y:"22%", opacity:0.4, delay:"1.2s",  dur:"9s"  },
  { size:5, x:"82%",  y:"62%", opacity:0.35,delay:"0.4s",  dur:"8s"  },
  { size:2, x:"22%",  y:"72%", opacity:0.5, delay:"2.1s",  dur:"6s"  },
  { size:4, x:"55%",  y:"16%", opacity:0.3, delay:"0.8s",  dur:"11s" },
  { size:3, x:"12%",  y:"52%", opacity:0.45,delay:"3s",    dur:"8.5s"},
  { size:6, x:"68%",  y:"80%", opacity:0.25,delay:"1.6s",  dur:"10s" },
];

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function NestleHero3D() {
  const [mouse, setMouse]   = useState({ x: 0, y: 0 });
  const [target, setTarget] = useState({ x: 0, y: 0 });
  const rafRef  = useRef();
  const current = useRef({ x: 0, y: 0 });

  // Smooth lerp mouse → rotation
  const lerp = (a, b, t) => a + (b - a) * t;

  useEffect(() => {
    const animate = () => {
      current.current.x = lerp(current.current.x, target.x, 0.05);
      current.current.y = lerp(current.current.y, target.y, 0.05);
      setMouse({ ...current.current });
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target]);

  const handlePointer = useCallback((e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    const ny = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
    setTarget({ x: nx, y: ny });
  }, []);

  const handleTouch = useCallback((e) => {
    const t = e.touches[0];
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const nx = ((t.clientX - rect.left) / rect.width  - 0.5) * 2;
    const ny = ((t.clientY - rect.top)  / rect.height - 0.5) * 2;
    setTarget({ x: nx, y: ny });
  }, []);

  const handleLeave = useCallback(() => setTarget({ x: 0, y: 0 }), []);

  // CSS 3D parallax transform (mouse → rotateX/Y)
  const pivotStyle = {
    transform: `rotateY(${mouse.x * 14}deg) rotateX(${-mouse.y * 10}deg)`,
  };

  const brands = ["Nescafé","KitKat","Maggi","Milo","Nespresso","San Pellegrino","Gerber","Purina","Nestlé Pure Life","Haagen-Dazs"];
  const tickerItems = [...brands, ...brands]; // doubled for seamless loop

  return (
    <>
      <GlobalStyles />

      <section
        className="nestle-hero"
        onMouseMove={handlePointer}
        onTouchMove={handleTouch}
        onMouseLeave={handleLeave}
        aria-label="Nestlé Hero Section"
      >
        {/* ── Studio environment lights ── */}
        <div className="env-light-top"   aria-hidden="true" />
        <div className="env-light-left"  aria-hidden="true" />
        <div className="env-light-right" aria-hidden="true" />
        <div className="env-light-bottom"aria-hidden="true" />
        <div className="grain"           aria-hidden="true" />

        {/* ── Floating particles ── */}
        {PARTICLES.map((p, i) => (
          <div
            key={i}
            className="particle"
            aria-hidden="true"
            style={{
              width:  p.size,
              height: p.size,
              left:   p.x,
              top:    p.y,
              "--base-op": p.opacity,
              background: i % 3 === 0
                ? `rgba(212,168,83,${p.opacity})`
                : i % 3 === 1
                  ? `rgba(196,149,106,${p.opacity})`
                  : `rgba(227,6,19,${p.opacity * 0.6})`,
              boxShadow: `0 0 ${p.size * 3}px currentColor`,
              animation: `floatParticle ${p.dur} ease-in-out ${p.delay} infinite`,
            }}
          />
        ))}

        {/* ── Glassmorphism Navigation ── */}
        <nav className="glass-nav enter-1" role="navigation" aria-label="Main navigation">
          <div className="nav-logo">
            Nestlé<span>.</span>
          </div>
          <div className="nav-links">
            {["Heritage", "Brands", "Nutrition", "Sustainability", "Investors"].map(l => (
              <button key={l} className="nav-text-link" aria-label={l}>{l}</button>
            ))}
            <button className="nav-pill-btn" aria-label="Explore Our World">
              Explore World
            </button>
          </div>
        </nav>

        {/* ── Corner stats ── */}
        <div className="corner-accent enter-2" aria-label="Quick stats">
          <div className="corner-stat">
            <div className="corner-stat-num">188</div>
            <div className="corner-stat-label">Countries</div>
          </div>
          <div className="corner-divider" />
          <div className="corner-stat">
            <div className="corner-stat-num">2,000+</div>
            <div className="corner-stat-label">Brands</div>
          </div>
          <div className="corner-divider" />
          <div className="corner-stat">
            <div className="corner-stat-num">1866</div>
            <div className="corner-stat-label">Founded</div>
          </div>
        </div>

        {/* ── 3D Scene (Suspense boundary in R3F version) ── */}
        <div className="scene-stage" aria-hidden="true">
          <div className="scene-pivot blob-enter" style={pivotStyle}>
            <div className="blob-wrap">
              {/* Liquid blob — swap this for <R3FBlob /> in production */}
              <LiquidBlob size={typeof window !== "undefined" && window.innerWidth < 600 ? 280 : 460} />

              {/* Orbital rings */}
              <div className="orbit orbit-1">
                <div className="orbit-dot" />
              </div>
              <div className="orbit orbit-2">
                <div className="orbit-dot orbit-dot-sm" style={{ top: "calc(100% - 2px)" }} />
              </div>
              <div className="orbit orbit-3">
                <div className="orbit-dot" style={{ left: "calc(100% - 3px)", top: "calc(50% - 3px)" }} />
              </div>

              {/* Ground reflection disc */}
              <div className="reflection-disc" />
            </div>
          </div>
        </div>

        {/* ── Hero text overlay ── */}
        <div className="hero-overlay" role="main">
          <div className="hero-eyebrow enter-2" aria-hidden="true">
            <div className="eyebrow-line" />
            <span className="eyebrow-text">Since 1866 · Vevey, Switzerland</span>
          </div>

          <h1 className="hero-h1 enter-3">
            <em>Good Food,</em>
            <strong>Good Life.</strong>
          </h1>

          <p className="hero-sub enter-4">
            From farm to fork, we nourish billions every day — crafting food and beverages that bring joy, health, and belonging to every table on Earth.
          </p>

          <div className="hero-actions enter-5">
            <button className="cta-primary" aria-label="Discover Our Brands">
              Discover Our Brands
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8H13M9 4l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="cta-ghost" aria-label="Watch Our Story">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2"/>
                <path d="M6.5 5.5l4 2.5-4 2.5V5.5z" fill="rgba(255,255,255,0.8)"/>
              </svg>
              Watch Our Story
            </button>
          </div>
        </div>

        {/* ── Scroll indicator ── */}
        <div className="scroll-ind enter-5" aria-hidden="true">
          <div className="scroll-track">
            <div className="scroll-fill" />
          </div>
          <span>Scroll</span>
        </div>

        {/* ── Brand ticker ── */}
        <div className="bottom-ticker" aria-hidden="true">
          <div className="ticker-track">
            {tickerItems.map((item, i) => (
              <div key={i} className="ticker-item">
                <span>{item}</span>
                <span className="ticker-sep" />
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────────────
          BELOW THE FOLD — brief content to show the hero in context
      ───────────────────────────────────────────────────────────────────── */}
      <section style={{
        background: T.cream,
        padding: "100px 40px 80px",
        textAlign: "center",
      }}>
        <p style={{
          fontFamily:"'Cormorant Garamond',serif",
          fontSize:"clamp(28px,4vw,52px)",
          fontWeight:300,
          color:T.dark,
          lineHeight:1.3,
          maxWidth:700,
          margin:"0 auto",
          letterSpacing:"-0.5px",
        }}>
          "Unlocking the power of food to enhance quality of life for{" "}
          <em style={{ fontStyle:"italic", color:T.brown }}>everyone, today and for generations to come.</em>"
        </p>
        <div style={{
          marginTop:48,
          display:"flex",
          justifyContent:"center",
          gap:clamp(24),
          flexWrap:"wrap",
        }}>
          {[
            ["2B+",  "Consumers Daily"],
            ["270K+","Global Employees"],
            ["87B",  "CHF Annual Revenue"],
          ].map(([n, l]) => (
            <div key={n} style={{ minWidth:160 }}>
              <div style={{
                fontFamily:"'Cormorant Garamond',serif",
                fontSize:"clamp(42px,5vw,60px)",
                fontWeight:700,
                color:T.brown,
                lineHeight:1,
              }}>{n}</div>
              <div style={{ fontSize:13, color:T.muted, marginTop:6, letterSpacing:"1px", textTransform:"uppercase" }}>{l}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

// tiny helper used in JSX
function clamp(v) { return `clamp(24px,4vw,${v * 2}px)`; }

/* ═══════════════════════════════════════════════════════════════════════════
   REACT THREE FIBER DROP-IN UPGRADE
   Install: npm install three @react-three/fiber @react-three/drei
   
   Replace <LiquidBlob> inside .blob-wrap with <R3FScene mouse={mouse} />
   
   ```jsx
   import { Canvas, useFrame } from '@react-three/fiber';
   import { Environment, MeshDistortMaterial } from '@react-three/drei';
   import { Suspense, useRef } from 'react';
   import * as THREE from 'three';

   function AnimatedBlob({ mouse }) {
     const meshRef = useRef();
     useFrame(({ clock }) => {
       const t = clock.getElapsedTime();
       meshRef.current.rotation.y  = t * 0.18 + mouse.x * 0.4;
       meshRef.current.rotation.x  = Math.sin(t * 0.3) * 0.15 - mouse.y * 0.3;
       meshRef.current.rotation.z  = Math.cos(t * 0.2) * 0.08;
       meshRef.current.position.y  = Math.sin(t * 0.6) * 0.12;
       const s = 1 + Math.sin(t * 0.7) * 0.025;
       meshRef.current.scale.setScalar(s);
     });
     return (
       <mesh ref={meshRef} castShadow>
         <sphereGeometry args={[1.8, 128, 128]} />
         <MeshDistortMaterial
           color="#6F4E37"
           roughness={0.15}
           metalness={0.6}
           distort={0.35}
           speed={2.2}
           envMapIntensity={1.8}
         />
       </mesh>
     );
   }

   export function R3FScene({ mouse }) {
     return (
       <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]}
               style={{ background: 'transparent' }} gl={{ alpha: true }}>
         <Suspense fallback={null}>
           <Environment preset="studio" />
           <ambientLight intensity={0.3} />
           <pointLight position={[-3, 3, 3]} intensity={1.5} color="#D4A853" />
           <pointLight position={[3, -2, 2]} intensity={0.8} color="#E30613" />
           <AnimatedBlob mouse={mouse} />
         </Suspense>
       </Canvas>
     );
   }
   ```
═══════════════════════════════════════════════════════════════════════════ */
