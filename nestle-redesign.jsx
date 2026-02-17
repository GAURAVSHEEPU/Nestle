import { useState, useEffect, useRef, useCallback } from "react";

// ─── COLOR & TYPOGRAPHY TOKENS ───────────────────────────────────────────────
const C = {
  brown: "#6F4E37",
  red: "#E30613",
  cream: "#F9F7F2",
  darkBrown: "#3D2B1F",
  lightBrown: "#C4956A",
  gold: "#D4A853",
  white: "#FFFFFF",
  muted: "#8B7355",
};

// ─── GOOGLE FONTS ─────────────────────────────────────────────────────────────
const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    :root {
      --brown: ${C.brown};
      --red: ${C.red};
      --cream: ${C.cream};
      --dark: ${C.darkBrown};
      --light: ${C.lightBrown};
      --gold: ${C.gold};
      --muted: ${C.muted};
    }
    html { scroll-behavior: smooth; }
    body { font-family: 'DM Sans', sans-serif; background: var(--cream); color: var(--dark); overflow-x: hidden; }
    .serif { font-family: 'Playfair Display', serif; }
    ::selection { background: var(--red); color: white; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: var(--cream); }
    ::-webkit-scrollbar-thumb { background: var(--brown); border-radius: 2px; }

    /* ── HERO PARALLAX ── */
    .hero-wrap { position:relative; height:100vh; min-height:700px; overflow:hidden; background: linear-gradient(160deg,#3D2B1F 0%,#6F4E37 45%,#C4956A 100%); display:flex; align-items:center; justify-content:center; }
    .hero-grain { position:absolute; inset:0; opacity:0.06; background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); background-size:200px; pointer-events:none; }
    .floating-el { position:absolute; pointer-events:none; will-change:transform; transition:transform 0.15s cubic-bezier(.25,.46,.45,.94); }
    .hero-content { position:relative; z-index:10; text-align:center; padding:0 24px; }
    .hero-badge { display:inline-flex; align-items:center; gap:8px; background:rgba(255,255,255,0.12); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.2); border-radius:999px; padding:8px 20px; color:rgba(255,255,255,0.9); font-size:13px; letter-spacing:2px; text-transform:uppercase; margin-bottom:28px; }
    .hero-h1 { font-family:'Playfair Display',serif; font-size:clamp(52px,9vw,120px); font-weight:900; line-height:0.92; color:white; letter-spacing:-2px; }
    .hero-h1 em { color:var(--gold); font-style:italic; }
    .hero-sub { margin-top:24px; font-size:clamp(16px,2vw,20px); color:rgba(255,255,255,0.7); font-weight:300; max-width:520px; margin-left:auto; margin-right:auto; line-height:1.6; }
    .hero-cta { margin-top:44px; display:flex; gap:16px; justify-content:center; flex-wrap:wrap; }
    .btn-primary { padding:16px 40px; background:var(--red); color:white; border:none; border-radius:999px; font-size:15px; font-weight:600; cursor:pointer; letter-spacing:0.5px; transition:all 0.3s cubic-bezier(.25,.46,.45,.94); box-shadow:0 8px 32px rgba(227,6,19,0.4); }
    .btn-primary:hover { transform:translateY(-3px) scale(1.02); box-shadow:0 16px 48px rgba(227,6,19,0.5); }
    .btn-ghost { padding:16px 40px; background:transparent; color:white; border:1.5px solid rgba(255,255,255,0.4); border-radius:999px; font-size:15px; font-weight:500; cursor:pointer; transition:all 0.3s ease; backdrop-filter:blur(8px); }
    .btn-ghost:hover { background:rgba(255,255,255,0.12); border-color:white; }
    .scroll-hint { position:absolute; bottom:40px; left:50%; transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; gap:8px; color:rgba(255,255,255,0.5); font-size:11px; letter-spacing:3px; text-transform:uppercase; }
    .scroll-line { width:1px; height:48px; background:linear-gradient(to bottom,rgba(255,255,255,0.5),transparent); animation:scrollPulse 1.8s ease-in-out infinite; }
    @keyframes scrollPulse { 0%,100%{opacity:0.3;transform:scaleY(1)} 50%{opacity:1;transform:scaleY(1.1)} }

    /* ── NAV ── */
    .nav { position:fixed; top:0; left:0; right:0; z-index:100; padding:0 40px; height:72px; display:flex; align-items:center; justify-content:space-between; transition:all 0.4s ease; }
    .nav.scrolled { background:rgba(249,247,242,0.92); backdrop-filter:blur(20px); border-bottom:1px solid rgba(111,78,55,0.12); box-shadow:0 4px 32px rgba(0,0,0,0.06); }
    .nav-logo { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; color:white; letter-spacing:-0.5px; transition:color 0.4s; }
    .nav.scrolled .nav-logo { color:var(--dark); }
    .nav-links { display:flex; gap:8px; }
    .nav-link { position:relative; padding:8px 16px; font-size:14px; font-weight:500; color:rgba(255,255,255,0.85); border:none; background:transparent; cursor:pointer; border-radius:8px; transition:color 0.3s; letter-spacing:0.3px; }
    .nav.scrolled .nav-link { color:var(--muted); }
    .nav-link:hover { color:white; }
    .nav.scrolled .nav-link:hover { color:var(--dark); }
    .nav-link::after { content:''; position:absolute; bottom:4px; left:16px; right:16px; height:1.5px; background:var(--gold); transform:scaleX(0); transform-origin:right; transition:transform 0.3s cubic-bezier(.25,.46,.45,.94); }
    .nav-link:hover::after { transform:scaleX(1); transform-origin:left; }
    .nav-cta-btn { padding:10px 24px; background:var(--red); color:white; border:none; border-radius:999px; font-size:13px; font-weight:600; cursor:pointer; transition:all 0.3s ease; }
    .nav-cta-btn:hover { transform:scale(1.05); box-shadow:0 4px 20px rgba(227,6,19,0.4); }

    /* ── REVEAL ANIMATIONS ── */
    .reveal { opacity:0; transform:translateY(48px); transition:opacity 0.8s cubic-bezier(.25,.46,.45,.94), transform 0.8s cubic-bezier(.25,.46,.45,.94); }
    .reveal.visible { opacity:1; transform:translateY(0); }
    .reveal-left { opacity:0; transform:translateX(-60px); transition:opacity 0.9s cubic-bezier(.25,.46,.45,.94), transform 0.9s cubic-bezier(.25,.46,.45,.94); }
    .reveal-left.visible { opacity:1; transform:translateX(0); }
    .reveal-right { opacity:0; transform:translateX(60px); transition:opacity 0.9s cubic-bezier(.25,.46,.45,.94), transform 0.9s cubic-bezier(.25,.46,.45,.94); }
    .reveal-right.visible { opacity:1; transform:translateX(0); }

    /* ── SECTION COMMON ── */
    .section { padding:120px 40px; max-width:1280px; margin:0 auto; }
    .section-label { font-size:11px; letter-spacing:4px; text-transform:uppercase; color:var(--red); font-weight:600; margin-bottom:16px; }
    .section-title { font-family:'Playfair Display',serif; font-size:clamp(36px,5vw,72px); font-weight:700; line-height:1.05; color:var(--dark); letter-spacing:-1.5px; }
    .section-title em { color:var(--brown); font-style:italic; }

    /* ── BENTO GRID ── */
    .bento-grid { display:grid; grid-template-columns:repeat(3,1fr); grid-template-rows:auto auto; gap:20px; margin-top:60px; }
    @media(max-width:768px){ .bento-grid{grid-template-columns:1fr;} }
    .bento-card { border-radius:24px; overflow:hidden; cursor:pointer; position:relative; transition:transform 0.4s cubic-bezier(.25,.46,.45,.94), box-shadow 0.4s ease; }
    .bento-card:hover { transform:translateY(-8px) scale(1.02); box-shadow:0 32px 80px rgba(0,0,0,0.18); }
    .bento-card.tall { grid-row: span 2; }
    .bento-inner { width:100%; height:100%; min-height:280px; display:flex; flex-direction:column; justify-content:flex-end; padding:32px; position:relative; overflow:hidden; }
    .bento-bg { position:absolute; inset:0; transition:transform 0.5s cubic-bezier(.25,.46,.45,.94); }
    .bento-card:hover .bento-bg { transform:scale(1.08); }
    .bento-tag { display:inline-block; background:rgba(255,255,255,0.2); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.3); border-radius:999px; padding:4px 14px; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:white; margin-bottom:12px; }
    .bento-name { font-family:'Playfair Display',serif; font-size:clamp(28px,4vw,42px); font-weight:800; color:white; line-height:1; }
    .bento-desc { margin-top:8px; font-size:14px; color:rgba(255,255,255,0.75); line-height:1.5; max-height:0; overflow:hidden; transition:max-height 0.5s ease, opacity 0.5s ease; opacity:0; }
    .bento-card:hover .bento-desc { max-height:80px; opacity:1; }
    .bento-arrow { position:absolute; top:24px; right:24px; width:40px; height:40px; background:rgba(255,255,255,0.15); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.25); border-radius:50%; display:flex; align-items:center; justify-content:center; color:white; font-size:18px; transition:all 0.3s ease; }
    .bento-card:hover .bento-arrow { background:white; color:var(--dark); transform:rotate(45deg); }

    /* ── IMPACT COUNTER ── */
    .impact-section { background:var(--dark); padding:100px 40px; position:relative; overflow:hidden; }
    .impact-section::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse at 30% 50%,rgba(111,78,55,0.3) 0%,transparent 60%); }
    .impact-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:48px; max-width:1100px; margin:60px auto 0; }
    .impact-item { text-align:center; }
    .impact-number { font-family:'Playfair Display',serif; font-size:clamp(52px,6vw,80px); font-weight:900; color:var(--gold); line-height:1; }
    .impact-unit { font-size:clamp(24px,3vw,36px); color:var(--light); }
    .impact-label { margin-top:12px; font-size:15px; color:rgba(255,255,255,0.6); font-weight:400; line-height:1.4; }

    /* ── CIRCULAR TEXT ── */
    .circular-text-wrap { display:flex; justify-content:center; margin-bottom:0; }
    .circular-svg { animation:rotateSlow 20s linear infinite; width:180px; height:180px; }
    @keyframes rotateSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    .circular-center { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); font-size:28px; }

    /* ── RECIPE CARD ── */
    .recipe-section { padding:120px 40px; background:linear-gradient(135deg,#F9F7F2 0%,#f0ebe2 100%); }
    .recipe-flip-wrap { perspective:1200px; width:100%; max-width:420px; height:560px; cursor:pointer; }
    .recipe-flip-inner { position:relative; width:100%; height:100%; transform-style:preserve-3d; transition:transform 0.8s cubic-bezier(.25,.46,.45,.94); }
    .recipe-flip-wrap.flipped .recipe-flip-inner { transform:rotateY(180deg); }
    .recipe-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:28px; overflow:hidden; }
    .recipe-front { background:linear-gradient(160deg,var(--brown) 0%,var(--dark) 100%); display:flex; flex-direction:column; justify-content:flex-end; padding:36px; }
    .recipe-back { background:var(--cream); transform:rotateY(180deg); display:flex; flex-direction:column; justify-content:flex-start; padding:36px; border:1px solid rgba(111,78,55,0.1); }
    .recipe-img { position:absolute; inset:0; opacity:0.35; object-fit:cover; width:100%; height:100%; }
    .recipe-tag { display:inline-block; background:var(--red); color:white; font-size:10px; letter-spacing:3px; text-transform:uppercase; padding:5px 14px; border-radius:999px; font-weight:600; margin-bottom:16px; }
    .recipe-title { font-family:'Playfair Display',serif; font-size:34px; font-weight:800; color:white; line-height:1.1; }
    .recipe-meta { margin-top:16px; display:flex; gap:20px; }
    .recipe-meta-item { font-size:13px; color:rgba(255,255,255,0.7); }
    .recipe-meta-item strong { display:block; color:white; font-size:16px; font-weight:600; }
    .recipe-flip-hint { position:absolute; top:20px; right:20px; background:rgba(255,255,255,0.15); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.25); border-radius:999px; padding:6px 14px; font-size:11px; color:rgba(255,255,255,0.8); letter-spacing:1px; }
    .recipe-ing-title { font-family:'Playfair Display',serif; font-size:24px; font-weight:700; color:var(--dark); margin-bottom:20px; }
    .recipe-ing-list { list-style:none; display:flex; flex-direction:column; gap:10px; }
    .recipe-ing-item { display:flex; align-items:center; gap:12px; font-size:14px; color:var(--muted); }
    .recipe-ing-item::before { content:''; width:6px; height:6px; border-radius:50%; background:var(--red); flex-shrink:0; }
    .recipe-steps-title { font-family:'Playfair Display',serif; font-size:18px; font-weight:700; color:var(--dark); margin:24px 0 12px; }
    .recipe-step { font-size:13px; color:var(--muted); line-height:1.6; padding:8px 0; border-bottom:1px solid rgba(111,78,55,0.08); }
    .recipe-step:last-child { border-bottom:none; }
    .recipe-step-num { font-weight:700; color:var(--brown); }

    /* ── SVG MAP ── */
    .map-section { padding:100px 40px; background:var(--dark); position:relative; overflow:hidden; }
    .map-section::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse at 70% 50%,rgba(196,149,106,0.12) 0%,transparent 60%); }
    .map-container { position:relative; max-width:900px; margin:60px auto 0; }
    .map-svg { width:100%; opacity:0.9; }
    .pulse-dot { animation:pulseDot 2s ease-in-out infinite; }
    @keyframes pulseDot {
      0%,100% { r:4; opacity:1; }
      50% { r:7; opacity:0.5; }
    }
    .pulse-ring { animation:pulseRing 2s ease-in-out infinite; }
    @keyframes pulseRing {
      0% { r:8; opacity:0.8; stroke-width:2; }
      100% { r:20; opacity:0; stroke-width:0.5; }
    }

    /* ── PHILOSOPHY ── */
    .philosophy-section { padding:140px 40px; background:var(--cream); position:relative; overflow:hidden; }
    .philosophy-number { font-family:'Playfair Display',serif; font-size:clamp(120px,18vw,280px); font-weight:900; color:rgba(111,78,55,0.07); position:absolute; top:-20px; left:-20px; line-height:1; pointer-events:none; letter-spacing:-10px; }
    .philosophy-grid { display:grid; grid-template-columns:1fr 1fr; gap:80px; align-items:center; }
    @media(max-width:768px){ .philosophy-grid{grid-template-columns:1fr;} }
    .pill-list { display:flex; flex-direction:column; gap:16px; margin-top:40px; }
    .pill-item { display:flex; align-items:center; gap:16px; padding:20px 24px; background:white; border-radius:16px; box-shadow:0 2px 16px rgba(0,0,0,0.04); transition:all 0.3s ease; }
    .pill-item:hover { transform:translateX(8px); box-shadow:0 8px 32px rgba(0,0,0,0.08); }
    .pill-icon { width:44px; height:44px; border-radius:12px; background:linear-gradient(135deg,var(--brown),var(--dark)); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0; }
    .pill-text h4 { font-size:15px; font-weight:600; color:var(--dark); }
    .pill-text p { font-size:13px; color:var(--muted); margin-top:2px; }

    /* ── FOOTER ── */
    .footer { background:#1a0f0a; padding:80px 40px 40px; }
    .footer-grid { display:grid; grid-template-columns:2fr 1fr 1fr 1fr; gap:60px; max-width:1280px; margin:0 auto; padding-bottom:60px; border-bottom:1px solid rgba(255,255,255,0.06); }
    @media(max-width:768px){ .footer-grid{grid-template-columns:1fr 1fr;} }
    .footer-brand { font-family:'Playfair Display',serif; font-size:24px; font-weight:700; color:white; margin-bottom:16px; }
    .footer-tagline { font-size:14px; color:rgba(255,255,255,0.4); line-height:1.7; max-width:280px; }
    .footer-col-title { font-size:11px; letter-spacing:3px; text-transform:uppercase; color:var(--gold); margin-bottom:20px; font-weight:600; }
    .footer-link { display:block; font-size:14px; color:rgba(255,255,255,0.5); padding:5px 0; cursor:pointer; transition:color 0.2s; }
    .footer-link:hover { color:white; }
    .footer-bottom { display:flex; justify-content:space-between; align-items:center; padding-top:32px; max-width:1280px; margin:0 auto; }
    .footer-copy { font-size:12px; color:rgba(255,255,255,0.25); }
    .footer-dots { display:flex; gap:8px; }
    .footer-dot { width:8px; height:8px; border-radius:50%; }

    /* ── MARQUEE ── */
    .marquee-wrap { overflow:hidden; background:var(--red); padding:18px 0; }
    .marquee-track { display:flex; gap:60px; white-space:nowrap; animation:marqueeScroll 22s linear infinite; }
    .marquee-item { font-family:'Playfair Display',serif; font-size:20px; font-weight:700; color:white; display:flex; align-items:center; gap:24px; }
    .marquee-sep { width:6px; height:6px; border-radius:50%; background:rgba(255,255,255,0.5); }
    @keyframes marqueeScroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }

    /* ── CURSOR ── */
    .custom-cursor { position:fixed; pointer-events:none; z-index:9999; mix-blend-mode:difference; }
    .cursor-dot { width:8px; height:8px; border-radius:50%; background:white; position:fixed; transform:translate(-50%,-50%); transition:transform 0.1s, width 0.2s, height 0.2s; pointer-events:none; z-index:9999; }
    .cursor-ring { width:40px; height:40px; border:1.5px solid rgba(255,255,255,0.7); border-radius:50%; position:fixed; transform:translate(-50%,-50%); pointer-events:none; z-index:9998; transition:width 0.3s,height 0.3s,opacity 0.3s; }

    /* ── ABOUT STRIP ── */
    .about-strip { padding:100px 40px; background:linear-gradient(135deg,var(--brown) 0%,var(--dark) 100%); position:relative; overflow:hidden; }
    .about-strip::after { content:''; position:absolute; bottom:-80px; right:-80px; width:400px; height:400px; border-radius:50%; background:rgba(255,255,255,0.04); }
    .about-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:40px; max-width:860px; margin:60px auto 0; }
    .stat-box { text-align:center; }
    .stat-num { font-family:'Playfair Display',serif; font-size:clamp(44px,6vw,64px); font-weight:900; color:white; line-height:1; }
    .stat-label { font-size:14px; color:rgba(255,255,255,0.6); margin-top:8px; }
  `}</style>
);

// ─── FLOATING PARALLAX ELEMENTS ───────────────────────────────────────────────
const floatingEls = [
  { emoji:"☕", size:52, x:10, y:20, depth:0.04, opacity:0.9 },
  { emoji:"🫘", size:28, x:25, y:70, depth:0.06, opacity:0.7 },
  { emoji:"🍫", size:44, x:72, y:15, depth:0.05, opacity:0.85 },
  { emoji:"🌾", size:36, x:80, y:65, depth:0.03, opacity:0.7 },
  { emoji:"🥛", size:40, x:60, y:78, depth:0.07, opacity:0.8 },
  { emoji:"☕", size:24, x:88, y:40, depth:0.04, opacity:0.5 },
  { emoji:"🍵", size:34, x:15, y:50, depth:0.05, opacity:0.65 },
  { emoji:"✨", size:20, x:50, y:10, depth:0.08, opacity:0.6 },
  { emoji:"🌿", size:30, x:40, y:85, depth:0.04, opacity:0.7 },
];

function Hero({ scrollY }) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const heroRef = useRef();

  const handleMouseMove = useCallback((e) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMouse({
      x: (e.clientX - rect.width / 2) / rect.width,
      y: (e.clientY - rect.height / 2) / rect.height,
    });
  }, []);

  return (
    <section className="hero-wrap" ref={heroRef} onMouseMove={handleMouseMove}>
      <div className="hero-grain" />

      {floatingEls.map((el, i) => (
        <div
          key={i}
          className="floating-el"
          style={{
            left: `${el.x}%`,
            top: `${el.y}%`,
            fontSize: el.size,
            opacity: el.opacity,
            transform: `translate(${mouse.x * el.depth * 600}px, ${mouse.y * el.depth * 400 + scrollY * 0.15}px)`,
          }}
        >
          {el.emoji}
        </div>
      ))}

      <div className="hero-content">
        <div className="hero-badge">
          <span>✦</span>
          <span>Since 1866 · Good Food, Good Life</span>
        </div>
        <h1 className="hero-h1 serif">
          Nourishing<br />
          <em>Every Life,</em><br />
          Every Day
        </h1>
        <p className="hero-sub">
          From the mountains of Switzerland to every table on earth — we craft food and beverages that bring joy, health, and belonging.
        </p>
        <div className="hero-cta">
          <button className="btn-primary">Discover Our World →</button>
          <button className="btn-ghost">Our Story</button>
        </div>
      </div>

      <div className="scroll-hint">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  );
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function Nav({ scrollY }) {
  const scrolled = scrollY > 60;
  const links = ["Heritage", "Brands", "Impact", "Recipes", "Sustainability"];
  return (
    <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-logo">Nestlé</div>
      <div className="nav-links">
        {links.map(l => (
          <button key={l} className="nav-link">{l}</button>
        ))}
      </div>
      <button className="nav-cta-btn">Investor Relations</button>
    </nav>
  );
}

// ─── MARQUEE ─────────────────────────────────────────────────────────────────
function Marquee() {
  const items = ["Nescafé", "KitKat", "Maggi", "Milo", "Nestlé Pure Life", "Nespresso", "San Pellegrino", "Gerber", "Purina", "Häagen-Dazs"];
  const doubled = [...items, ...items];
  return (
    <div className="marquee-wrap">
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <div key={i} className="marquee-item">
            <span>{item}</span>
            {i < doubled.length - 1 && <span className="marquee-sep" />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BENTO GRID ──────────────────────────────────────────────────────────────
const brands = [
  { name:"Nescafé", tag:"Coffee", desc:"The world's most beloved instant coffee, crafted for every morning ritual.", color:"linear-gradient(145deg,#2C1810,#6F3025)", emoji:"☕", tall:true },
  { name:"KitKat", tag:"Confection", desc:"Have a Break. Have a KitKat. Iconic since 1935.", color:"linear-gradient(145deg,#C0392B,#8B0000)", emoji:"🍫", tall:false },
  { name:"Maggi", tag:"Culinary", desc:"Real ingredients, real flavors. The heart of home cooking.", color:"linear-gradient(145deg,#B7950B,#6E5618)", emoji:"🌾", tall:false },
  { name:"Milo", tag:"Energy", desc:"The energy drink that fuels champions and childhood dreams.", color:"linear-gradient(145deg,#1B5E20,#2E7D32)", emoji:"💪", tall:false },
  { name:"Nespresso", tag:"Premium", desc:"Mastery of aroma, precision of extraction, pure indulgence.", color:"linear-gradient(145deg,#1C1C1C,#3D2B2B)", emoji:"☕", tall:false },
];

function BentoGrid({ visible }) {
  return (
    <section style={{ padding:"120px 40px", background:C.cream }}>
      <div style={{ maxWidth:"1280px", margin:"0 auto" }}>
        <div className={`reveal ${visible ? "visible" : ""}`}>
          <p className="section-label">Our Portfolio</p>
          <h2 className="section-title">Iconic Brands,<br /><em>Beloved Worldwide</em></h2>
        </div>
        <div className="bento-grid">
          {brands.map((b, i) => (
            <div
              key={b.name}
              className={`bento-card reveal ${b.tall ? "tall" : ""} ${visible ? "visible" : ""}`}
              style={{ transitionDelay:`${i * 0.1}s` }}
            >
              <div className="bento-inner">
                <div className="bento-bg" style={{ background:b.color }} />
                <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-70%)", fontSize:b.tall?90:60, opacity:0.2, pointerEvents:"none" }}>
                  {b.emoji}
                </div>
                <div className="bento-arrow">→</div>
                <div style={{ position:"relative", zIndex:2 }}>
                  <span className="bento-tag">{b.tag}</span>
                  <div className="bento-name">{b.name}</div>
                  <p className="bento-desc">{b.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── ANIMATED COUNTER ────────────────────────────────────────────────────────
function useCounter(target, duration = 2000, started) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);
  return count;
}

const impacts = [
  { value:2000, suffix:"M+", label:"People reached through\nnutrition programs", symbol:"🌍" },
  { value:188, suffix:"", label:"Countries where\nNestlé is present", symbol:"🗺️" },
  { value:270000, suffix:"+", label:"Employees\nworldwide", symbol:"👥" },
  { value:87, suffix:"B", label:"CHF revenue\nin 2023", symbol:"📈" },
];

function ImpactCounter({ visible }) {
  const n0 = useCounter(impacts[0].value, 2200, visible);
  const n1 = useCounter(impacts[1].value, 1800, visible);
  const n2 = useCounter(impacts[2].value, 2500, visible);
  const n3 = useCounter(impacts[3].value, 2000, visible);
  const counts = [n0, n1, n2, n3];

  return (
    <div className="impact-section">
      <div style={{ maxWidth:"1100px", margin:"0 auto", position:"relative", zIndex:1 }}>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
          <div className="circular-text-wrap" style={{ position:"relative", width:180, height:180, marginBottom:0 }}>
            <svg className="circular-svg" viewBox="0 0 180 180">
              <defs>
                <path id="circle" d="M90,90 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
              </defs>
              <text fill={C.gold} fontSize="11" letterSpacing="4" fontFamily="DM Sans" fontWeight="600" textTransform="uppercase">
                <textPath href="#circle">GOOD FOOD · GOOD LIFE · NESTLÉ · SINCE 1866 · </textPath>
              </text>
              <circle cx="90" cy="90" r="55" fill="none" stroke="rgba(212,168,83,0.2)" strokeWidth="1" />
            </svg>
            <div className="circular-center">✦</div>
          </div>
          <div style={{ textAlign:"center", marginTop:24 }}>
            <p className="section-label" style={{ color:C.gold }}>Global Impact</p>
            <h2 className="section-title" style={{ color:"white" }}>Numbers That<br /><em style={{ color:C.gold }}>Define Us</em></h2>
          </div>
        </div>
        <div className="impact-grid">
          {impacts.map((item, i) => (
            <div key={i} className={`impact-item reveal ${visible ? "visible" : ""}`} style={{ transitionDelay:`${i * 0.15}s` }}>
              <div style={{ fontSize:36, marginBottom:12 }}>{item.symbol}</div>
              <div className="impact-number">
                {counts[i].toLocaleString()}
                <span className="impact-unit">{item.suffix}</span>
              </div>
              <div className="impact-label">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── RECIPE CARD ─────────────────────────────────────────────────────────────
function RecipeCard({ visible }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <section className="recipe-section">
      <div style={{ maxWidth:"1280px", margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }}>
          <div className={`reveal-left ${visible ? "visible" : ""}`}>
            <p className="section-label">Chef's Pick</p>
            <h2 className="section-title">Recipe<br /><em>of the Day</em></h2>
            <p style={{ marginTop:24, color:C.muted, lineHeight:1.8, fontSize:16, maxWidth:420 }}>
              Every day, our culinary team curates a recipe from the world's finest cuisines — crafted with Nestlé's premium ingredients. Click the card to reveal the full recipe.
            </p>
            <div style={{ marginTop:36, padding:"24px 28px", background:"white", borderRadius:20, display:"flex", gap:24, boxShadow:"0 4px 24px rgba(0,0,0,0.06)" }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Playfair Display,serif", fontSize:28, fontWeight:900, color:C.red }}>15</div>
                <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>mins prep</div>
              </div>
              <div style={{ width:1, background:"rgba(111,78,55,0.12)" }} />
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Playfair Display,serif", fontSize:28, fontWeight:900, color:C.brown }}>4</div>
                <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>servings</div>
              </div>
              <div style={{ width:1, background:"rgba(111,78,55,0.12)" }} />
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Playfair Display,serif", fontSize:28, fontWeight:900, color:C.gold }}>★ 4.9</div>
                <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>rating</div>
              </div>
            </div>
          </div>
          <div className={`reveal-right ${visible ? "visible" : ""}`} style={{ display:"flex", justifyContent:"center" }}>
            <div className={`recipe-flip-wrap ${flipped ? "flipped" : ""}`} onClick={() => setFlipped(f => !f)}>
              <div className="recipe-flip-inner">
                {/* FRONT */}
                <div className="recipe-face recipe-front">
                  <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,rgba(61,43,31,0.2) 0%,rgba(61,43,31,0.85) 100%)" }} />
                  <div style={{ position:"absolute", top:0, left:0, right:0, bottom:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:120, opacity:0.25 }}>☕</div>
                  <div className="recipe-flip-hint">Tap to reveal →</div>
                  <div style={{ position:"relative", zIndex:2 }}>
                    <span className="recipe-tag">Nescafé Special</span>
                    <div className="recipe-title">Velvet Mocha Latte with Spiced Cream</div>
                    <div className="recipe-meta">
                      <div className="recipe-meta-item">
                        <strong>Easy</strong>
                        Difficulty
                      </div>
                      <div className="recipe-meta-item">
                        <strong>15 min</strong>
                        Total Time
                      </div>
                      <div className="recipe-meta-item">
                        <strong>4 cups</strong>
                        Yield
                      </div>
                    </div>
                  </div>
                </div>
                {/* BACK */}
                <div className="recipe-face recipe-back">
                  <h3 className="recipe-ing-title">Ingredients</h3>
                  <ul className="recipe-ing-list">
                    {["2 tsp Nescafé Gold instant coffee","250ml whole milk, steamed","30ml dark chocolate syrup","1 tsp vanilla extract","Pinch of cinnamon & cardamom","Whipped cream to top","Dark chocolate shavings"].map(i => (
                      <li key={i} className="recipe-ing-item">{i}</li>
                    ))}
                  </ul>
                  <h3 className="recipe-steps-title">Method</h3>
                  {["Dissolve Nescafé in 60ml hot water with chocolate syrup.","Steam milk until velvety and microfoam forms.","Combine with spices and pour over ice or serve hot.","Top generously with whipped cream & chocolate."].map((s, i) => (
                    <p key={i} className="recipe-step"><span className="recipe-step-num">{i + 1}. </span>{s}</p>
                  ))}
                  <button style={{ marginTop:20, padding:"12px 28px", background:C.red, color:"white", border:"none", borderRadius:999, fontSize:14, fontWeight:600, cursor:"pointer" }}>
                    Save Recipe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SVG WORLD MAP ────────────────────────────────────────────────────────────
const pulsePoints = [
  { cx:190, cy:110, label:"Americas" },
  { cx:490, cy:100, label:"Europe" },
  { cx:540, cy:160, label:"Africa" },
  { cx:690, cy:120, label:"Asia" },
  { cx:790, cy:200, label:"Pacific" },
  { cx:260, cy:240, label:"South America" },
];

function WorldMap({ visible }) {
  return (
    <section className="map-section">
      <div style={{ maxWidth:"1100px", margin:"0 auto", position:"relative", zIndex:1 }}>
        <div className={`reveal ${visible ? "visible" : ""}`} style={{ textAlign:"center" }}>
          <p className="section-label" style={{ color:C.gold }}>Global Presence</p>
          <h2 className="section-title" style={{ color:"white" }}>Everywhere<br /><em style={{ color:C.gold }}>You Are</em></h2>
          <p style={{ marginTop:20, color:"rgba(255,255,255,0.5)", fontSize:16, maxWidth:500, margin:"20px auto 0" }}>
            Operating across 188 countries, Nestlé brings good food and good life to billions every single day.
          </p>
        </div>
        <div className="map-container">
          <svg className="map-svg" viewBox="0 0 960 480" xmlns="http://www.w3.org/2000/svg">
            {/* Simplified world continents */}
            <rect width="960" height="480" fill="rgba(255,255,255,0.02)" rx="16" />
            {/* Americas */}
            <path d="M120 60 Q160 40 200 70 L220 140 Q200 200 180 280 Q160 320 140 340 Q120 310 100 270 L90 180 Z" fill="rgba(196,149,106,0.15)" stroke="rgba(196,149,106,0.3)" strokeWidth="1.5" />
            <path d="M200 200 Q240 190 260 230 L280 310 Q260 370 230 390 Q200 370 180 330 Z" fill="rgba(196,149,106,0.12)" stroke="rgba(196,149,106,0.25)" strokeWidth="1" />
            {/* Europe */}
            <path d="M430 50 Q490 30 540 60 L560 110 Q530 130 490 120 L460 100 Z" fill="rgba(196,149,106,0.15)" stroke="rgba(196,149,106,0.3)" strokeWidth="1.5" />
            {/* Africa */}
            <path d="M450 140 Q510 120 550 150 L570 240 Q560 320 530 380 Q490 400 460 370 L440 280 Q420 200 450 140 Z" fill="rgba(196,149,106,0.13)" stroke="rgba(196,149,106,0.28)" strokeWidth="1" />
            {/* Asia */}
            <path d="M560 50 Q680 30 760 60 L800 100 Q820 140 800 180 L740 200 Q680 190 620 170 Q570 140 560 100 Z" fill="rgba(196,149,106,0.15)" stroke="rgba(196,149,106,0.3)" strokeWidth="1.5" />
            {/* India */}
            <path d="M650 160 Q680 150 700 180 L690 240 Q670 260 650 240 Z" fill="rgba(196,149,106,0.12)" stroke="rgba(196,149,106,0.25)" strokeWidth="1" />
            {/* SE Asia */}
            <path d="M740 170 Q790 160 820 190 L810 230 Q780 240 750 220 Z" fill="rgba(196,149,106,0.12)" stroke="rgba(196,149,106,0.25)" strokeWidth="1" />
            {/* Australia */}
            <path d="M780 280 Q840 260 880 290 L900 340 Q880 380 840 390 L800 370 Q770 340 780 280 Z" fill="rgba(196,149,106,0.12)" stroke="rgba(196,149,106,0.25)" strokeWidth="1" />
            {/* Grid lines */}
            {[1,2,3,4].map(i => (
              <line key={`h${i}`} x1="0" y1={i*96} x2="960" y2={i*96} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            ))}
            {[1,2,3,4,5,6,7,8,9].map(i => (
              <line key={`v${i}`} x1={i*96} y1="0" x2={i*96} y2="480" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            ))}
            {/* Pulse points */}
            {pulsePoints.map((p, i) => (
              <g key={i}>
                <circle cx={p.cx} cy={p.cy} r="8" fill="none" stroke={C.gold} strokeWidth="1.5" className="pulse-ring" style={{ animationDelay:`${i * 0.4}s` }} />
                <circle cx={p.cx} cy={p.cy} r="4" fill={C.gold} className="pulse-dot" style={{ animationDelay:`${i * 0.4}s` }} />
                <text x={p.cx} y={p.cy - 14} textAnchor="middle" fill="rgba(212,168,83,0.8)" fontSize="9" letterSpacing="1" fontFamily="DM Sans">
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div style={{ display:"flex", justifyContent:"center", gap:40, marginTop:40, flexWrap:"wrap" }}>
          {["188 Countries", "270K+ Employees", "2B+ Consumers Daily"].map(s => (
            <div key={s} style={{ display:"flex", alignItems:"center", gap:10, color:"rgba(255,255,255,0.6)", fontSize:14 }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:C.gold, display:"inline-block" }} />
              {s}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PHILOSOPHY ───────────────────────────────────────────────────────────────
const pillars = [
  { icon:"🌱", title:"Regenerative Agriculture", desc:"Restoring biodiversity & soil health across our supply chain." },
  { icon:"💧", title:"Water Stewardship", desc:"Protecting freshwater resources for communities worldwide." },
  { icon:"♻️", title:"Zero Waste Packaging", desc:"100% recyclable or reusable packaging by 2025." },
  { icon:"❤️", title:"Community Nutrition", desc:"Fighting malnutrition in vulnerable communities globally." },
];

function Philosophy({ visible }) {
  return (
    <section className="philosophy-section">
      <div className="philosophy-number">1866</div>
      <div style={{ maxWidth:"1280px", margin:"0 auto", position:"relative", zIndex:1 }}>
        <div className="philosophy-grid">
          <div className={`reveal-left ${visible ? "visible" : ""}`}>
            <p className="section-label">Our Commitment</p>
            <h2 className="section-title">Nestlé for<br /><em>a Better World</em></h2>
            <p style={{ marginTop:24, color:C.muted, lineHeight:1.9, fontSize:16, maxWidth:440 }}>
              For over 150 years, we've believed that nourishing people means nourishing our planet. Our sustainability framework guides every decision — from farm to fork.
            </p>
            <div className="pill-list">
              {pillars.map((p, i) => (
                <div key={i} className={`pill-item reveal ${visible ? "visible" : ""}`} style={{ transitionDelay:`${0.2 + i * 0.1}s` }}>
                  <div className="pill-icon">{p.icon}</div>
                  <div className="pill-text">
                    <h4>{p.title}</h4>
                    <p>{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={`reveal-right ${visible ? "visible" : ""}`}>
            <div style={{ background:"white", borderRadius:32, padding:48, boxShadow:"0 20px 80px rgba(0,0,0,0.08)", position:"relative", overflow:"hidden" }}>
              <div style={{ position:"absolute", top:-30, right:-30, width:200, height:200, borderRadius:"50%", background:"linear-gradient(135deg,rgba(111,78,55,0.06),rgba(227,6,19,0.04))" }} />
              <div style={{ fontFamily:"Playfair Display,serif", fontSize:18, fontWeight:700, color:C.dark, marginBottom:32 }}>
                Our 2030 Goals
              </div>
              {[
                { pct:78, label:"Renewable Energy Sourcing", color:C.brown },
                { pct:91, label:"Recyclable Packaging", color:C.red },
                { pct:65, label:"Regenerative Agriculture", color:C.gold },
                { pct:83, label:"Net Zero Progress", color:C.lightBrown },
              ].map((bar, i) => (
                <div key={i} style={{ marginBottom:24 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <span style={{ fontSize:14, color:C.muted }}>{bar.label}</span>
                    <span style={{ fontSize:14, fontWeight:700, color:bar.color }}>{bar.pct}%</span>
                  </div>
                  <div style={{ height:6, background:"rgba(111,78,55,0.08)", borderRadius:999, overflow:"hidden" }}>
                    <div style={{
                      height:"100%",
                      width: visible ? `${bar.pct}%` : "0%",
                      background:`linear-gradient(90deg,${bar.color},${bar.color}88)`,
                      borderRadius:999,
                      transition:`width 1.2s cubic-bezier(.25,.46,.45,.94) ${0.3 + i * 0.15}s`,
                    }} />
                  </div>
                </div>
              ))}
              <div style={{ marginTop:32, padding:"20px 24px", background:C.cream, borderRadius:16, border:"1px dashed rgba(111,78,55,0.2)" }}>
                <div style={{ fontFamily:"Playfair Display,serif", fontSize:14, fontStyle:"italic", color:C.brown, lineHeight:1.7 }}>
                  "We are committed to unlocking the power of food to enhance quality of life for everyone, today and for generations to come."
                </div>
                <div style={{ marginTop:12, fontSize:12, color:C.muted, fontWeight:600 }}>— Ulf Mark Schneider, CEO</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── ABOUT STRIP ─────────────────────────────────────────────────────────────
function AboutStrip() {
  return (
    <div className="about-strip">
      <div style={{ maxWidth:"1100px", margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
        <p className="section-label" style={{ color:"rgba(255,255,255,0.5)" }}>Our Heritage</p>
        <h2 className="section-title" style={{ color:"white" }}>Born in Switzerland,<br /><em style={{ color:C.gold }}>Raised by the World</em></h2>
        <p style={{ marginTop:24, color:"rgba(255,255,255,0.55)", fontSize:17, lineHeight:1.8, maxWidth:600, margin:"24px auto 0" }}>
          In 1866, Henri Nestlé created a life-saving infant formula in Vevey, Switzerland. That single act of nourishment became the foundation of a company now touching billions of lives.
        </p>
        <div className="about-stats">
          {[
            { num:"158", label:"Years of Heritage" },
            { num:"2,000+", label:"Product Brands" },
            { num:"#1", label:"Food & Bev Company" },
          ].map(s => (
            <div key={s.num} className="stat-box">
              <div className="stat-num">{s.num}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="footer-brand">Nestlé</div>
          <p className="footer-tagline">Good Food, Good Life. Enhancing quality of life and contributing to a healthier future for people and the planet.</p>
          <div style={{ marginTop:28, display:"flex", gap:12 }}>
            {["f", "in", "tw", "ig"].map(s => (
              <div key={s} style={{ width:36, height:36, background:"rgba(255,255,255,0.08)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:"rgba(255,255,255,0.5)", fontSize:12, cursor:"pointer", transition:"all 0.2s", fontWeight:600 }}>{s}</div>
            ))}
          </div>
        </div>
        {[
          { title:"Company", links:["About Us","History","Leadership","Newsroom","Careers"] },
          { title:"Brands", links:["Nescafé","KitKat","Maggi","Milo","Nespresso"] },
          { title:"Impact", links:["Sustainability","Community","Research","Nutrition","Reports"] },
        ].map(col => (
          <div key={col.title}>
            <div className="footer-col-title">{col.title}</div>
            {col.links.map(l => <a key={l} className="footer-link">{l}</a>)}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span className="footer-copy">© 2024 Nestlé S.A. · All rights reserved · Vevey, Switzerland</span>
        <div className="footer-dots">
          {[C.red, C.gold, C.lightBrown].map((c, i) => (
            <div key={i} className="footer-dot" style={{ background:c }} />
          ))}
        </div>
      </div>
    </footer>
  );
}

// ─── INTERSECTION OBSERVER HOOK ──────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function NestleApp() {
  const [scrollY, setScrollY] = useState(0);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [cursorRing, setCursorRing] = useState({ x: 0, y: 0 });
  const ringRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef();

  const [bentoRef, bentoVis] = useInView(0.1);
  const [impactRef, impactVis] = useInView(0.2);
  const [recipeRef, recipeVis] = useInView(0.15);
  const [mapRef, mapVis] = useInView(0.1);
  const [phRef, phVis] = useInView(0.1);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      setCursor({ x: e.clientX, y: e.clientY });
      const animate = () => {
        ringRef.current.x += (e.clientX - ringRef.current.x) * 0.12;
        ringRef.current.y += (e.clientY - ringRef.current.y) * 0.12;
        setCursorRing({ ...ringRef.current });
        rafRef.current = requestAnimationFrame(animate);
      };
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animate);
    };
    window.addEventListener("mousemove", onMove);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(rafRef.current); };
  }, []);

  // Reveal all .reveal elements via IntersectionObserver
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal, .reveal-left, .reveal-right").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <FontLink />

      {/* Custom cursor */}
      <div className="cursor-dot" style={{ left: cursor.x, top: cursor.y }} />
      <div className="cursor-ring" style={{ left: cursorRing.x, top: cursorRing.y }} />

      <Nav scrollY={scrollY} />
      <Hero scrollY={scrollY} />
      <Marquee />

      <div ref={bentoRef}><BentoGrid visible={bentoVis} /></div>

      <AboutStrip />

      <div ref={impactRef}><ImpactCounter visible={impactVis} /></div>

      <div ref={recipeRef}><RecipeCard visible={recipeVis} /></div>

      <div ref={mapRef}><WorldMap visible={mapVis} /></div>

      <div ref={phRef}><Philosophy visible={phVis} /></div>

      <Footer />
    </>
  );
}
