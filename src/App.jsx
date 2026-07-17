import React, { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, MessageCircle, Ticket, Plus, X } from "lucide-react";
/* ------------------------------------------------------------------ */
/* DATA — pulled from real SWAG session formats & footprint            */
/* ------------------------------------------------------------------ */

const SPORTS = [
  {
    id: "pickleball",
    name: "Pickleball with SWAG",
    tag: "Beginner Friendly",
    accent: "#06B6D4",
    blurb: "Weekend courts across Delhi & Gurugram. Paddles provided, ego left at the gate.",
    where: "Saket · GK1 · Gurugram",
    when: "Sundays · 4:00 PM",
  },
  {
    id: "badminton",
    name: "Baddy with Baddies",
    tag: "Weekend Only",
    accent: "#CCFF00",
    blurb: "Smash it out with the baddies. No pressure — just rallies and reruns.",
    where: "Khan Market · Gurugram",
    when: "Saturdays · 11:00 AM",
  },
  {
    id: "dance",
    name: "Groove Like a Girl",
    tag: "High Energy",
    accent: "#FF1493",
    blurb: "Dance fitness that feels like a party, not a workout class.",
    where: "Defence Colony",
    when: "Fridays · 6:00 PM",
  },
  {
    id: "yoga",
    name: "Flow Like a Girl",
    tag: "All Levels",
    accent: "#FFD166",
    blurb: "Aerial yoga & slow-flow sessions to stretch, breathe, and reset.",
    where: "Model Town",
    when: "Sundays · 11:00 AM",
  },
  {
    id: "running",
    name: "Run Like a Girl",
    tag: "Solo-Friendly",
    accent: "#FF6B35",
    blurb: "Pace with your people. No runner left behind, no PR required.",
    where: "Lodhi Estate",
    when: "Sundays · 7:30 AM",
  },
  {
    id: "tennis",
    name: "Smash Like a Girl",
    tag: "New Drop",
    accent: "#A3E635",
    blurb: "Rally with the crew on real courts, with real coaching on hand.",
    where: "Barakhamba Road",
    when: "Fridays · 5:45 PM",
  },
  {
    id: "horseriding",
    name: "Horse Riding with SWAG",
    tag: "Signature",
    accent: "#F43F5E",
    blurb: "Trot into something completely different this weekend.",
    where: "Gurugram Farms",
    when: "Monthly · Sundays",
  },
];

const TICKER_ITEMS = [
  "Pickleball · Saket · Sun 4PM · 6 spots left",
  "Baddy with Baddies · Gurugram · Sun 11AM",
  "Run Like a Girl · Lodhi Estate · Sun 7:30AM",
  "Hot Girls Do Pilates · Model Town · Sun 11AM",
  "Smash Like a Girl · Barakhamba · Fri 5:45PM",
];

const STEPS = [
  { n: "1", title: "Pick Your Session", copy: "Browse the weekend line-up — pickleball, badminton, dance, yoga, and more. Whatever fits your Sunday." },
  { n: "2", title: "Show Up Solo", copy: "No plus-one required, ever. Half the room is walking in alone. That's kind of the whole point." },
  { n: "3", title: "Leave With Friends", copy: "You came for the sport. You'll stay for the group chat that outlives the session." },
];

const FAQS = [
  { q: "Do I need to be good at sports to join?", a: "Zero experience needed. Half our crew showed up not knowing the rules — that's kind of the point." },
  { q: "Is it really women-only?", a: "Yes. Every session, every time. Safe, judgment-free, just us." },
  { q: "How do I get a SWAG Club Pass?", a: "Tap \"Claim Your Pass\" below, fill the 2-minute form, and you're in the WhatsApp group by evening." },
  { q: "What cities do you operate in?", a: "Delhi & Gurugram right now, with Jaipur weekends dropping in rotation." },
  { q: "Do I have to come with a friend?", a: "Come solo. That's literally step two of how this works." },
];

const LINKS = {
  instagram: "https://www.instagram.com/sweatlikeagirl/",
  whatsapp: "https://chat.whatsapp.com/IGeYpnmQxnw1v5qtGrnQO7",
  pass: "https://forms.gle/QsU58nfTfCe3sRi96",
};

/* ------------------------------------------------------------------ */
/* COLOR HELPERS — plain JS, so these never depend on Tailwind at all  */
/* ------------------------------------------------------------------ */

const C = {
  obsidian: "#09090B",
  cream: "#FAF9F6",
  pink: "#FF1493",
  lime: "#CCFF00",
  teal: "#06B6D4",
};

const hexToRgba = (hex, alpha) => {
  const h = hex.replace("#", "");
  const bigint = parseInt(h, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/* ------------------------------------------------------------------ */
/* COMPONENT                                                           */
/* ------------------------------------------------------------------ */

export default function SwagLanding() {
  const [cursor, setCursor] = useState({ x: -300, y: -300 });
  const [tickerIndex, setTickerIndex] = useState(0);
  const [activeSport, setActiveSport] = useState(0);
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [typing, setTyping] = useState(false);
  const [foilPos, setFoilPos] = useState({ x: 50, y: 50 });
  const [wordShift, setWordShift] = useState({});

  const wordRefs = useRef([]);
  const passTrackRef = useRef(null);
  const dragState = useRef({ dragging: false, startX: 0, scrollLeft: 0 });

  const sport = SPORTS[activeSport];

  useEffect(() => {
    const move = (e) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTickerIndex((i) => (i + 1) % TICKER_ITEMS.length), 2600);
    return () => clearInterval(id);
  }, []);

  const handleHeroMove = useCallback((e) => {
    const next = {};
    wordRefs.current.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 260;
      if (dist < maxDist) {
        const strength = (1 - dist / maxDist) * 16;
        const angle = Math.atan2(dy, dx);
        next[i] = { x: -Math.cos(angle) * strength, y: -Math.sin(angle) * strength };
      } else {
        next[i] = { x: 0, y: 0 };
      }
    });
    setWordShift(next);
  }, []);

  const handleHeroLeave = () => setWordShift({});

  const handleFoilMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setFoilPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const onDragStart = (e) => {
    const el = passTrackRef.current;
    dragState.current = {
      dragging: true,
      startX: (e.touches ? e.touches[0].clientX : e.clientX) - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
  };
  const onDragMove = (e) => {
    if (!dragState.current.dragging) return;
    const el = passTrackRef.current;
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - el.offsetLeft;
    const walk = x - dragState.current.startX;
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };
  const onDragEnd = () => (dragState.current.dragging = false);

  const openFAQ = (i) => {
    if (activeFAQ === i) {
      setActiveFAQ(null);
      return;
    }
    setActiveFAQ(i);
    setTyping(true);
    setTimeout(() => setTyping(false), 900);
  };

  const heroWords = ["INDIA'S", "WOMEN-ONLY", "SPORTS", "PARTY"];
  const heroLineBreaks = [0, 1, 2]; // line starts before these word indices (line 3 starts at word idx 2)

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{ backgroundColor: C.obsidian, color: C.cream, fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap');
        .display { font-family: 'Anton', sans-serif; }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .marquee-track { animation: marquee 22s linear infinite; }
        @keyframes floaty { 0%, 100% { transform: translateY(0) rotate(var(--r, -3deg)); } 50% { transform: translateY(-14px) rotate(var(--r, -3deg)); } }
        .float-tag { animation: floaty 5s ease-in-out infinite; }
        @keyframes pulseDot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.85); } }
        .pulse-dot { animation: pulseDot 1.6s ease-in-out infinite; }
        @keyframes blink { 0%, 100% { opacity: 0.2; } 50% { opacity: 1; } }
        .type-dot { animation: blink 1s ease-in-out infinite; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.5s ease; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .swag-select ::selection { background: ${C.pink}; color: white; }
      `}</style>

      {/* CURSOR GLOW */}
      <div
        className="pointer-events-none fixed z-50"
        style={{
          left: 0,
          top: 0,
          width: 420,
          height: 420,
          borderRadius: "9999px",
          filter: "blur(90px)",
          transform: `translate(${cursor.x - 210}px, ${cursor.y - 210}px)`,
          transition: "transform 100ms ease-out",
          background: `radial-gradient(circle, ${hexToRgba(C.pink, 0.35)} 0%, ${hexToRgba(C.pink, 0)} 70%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* NAV */}
      <nav
        className="fixed top-0 z-40 flex w-full items-center justify-between px-6 py-5 md:px-12"
        style={{
          backgroundColor: hexToRgba(C.obsidian, 0.5),
          borderBottom: `1px solid ${hexToRgba(C.cream, 0.08)}`,
          backdropFilter: "blur(10px)",
        }}
      >
        <span className="display text-xl tracking-tight">
          SW<span style={{ color: C.pink }}>A</span>G
        </span>
        <div className="hidden items-center gap-8 text-xs uppercase md:flex" style={{ letterSpacing: "0.2em", color: hexToRgba(C.cream, 0.6) }}>
          <a href="#manifesto" className="transition-colors hover:opacity-100" style={{ opacity: 0.85 }}>Manifesto</a>
          <a href="#court" className="transition-colors hover:opacity-100" style={{ opacity: 0.85 }}>The Court</a>
          <a href="#pass" className="transition-colors hover:opacity-100" style={{ opacity: 0.85 }}>The Pass</a>
          <a href="#ask" className="transition-colors hover:opacity-100" style={{ opacity: 0.85 }}>Ask Us</a>
        </div>
        <a
          href={LINKS.pass}
          target="_blank"
          rel="noreferrer"
          className="rounded-full px-4 py-2 text-xs uppercase transition-colors duration-300"
          style={{
            letterSpacing: "0.15em",
            border: `1px solid ${hexToRgba(C.pink, 0.5)}`,
            backgroundColor: hexToRgba(C.pink, 0.1),
            color: C.cream,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.pink)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = hexToRgba(C.pink, 0.1))}
        >
          Join the Pass
        </a>
      </nav>

      {/* ============================================================ */}
      {/* 01 — ARRIVAL / HERO                                          */}
      {/* ============================================================ */}
      <section
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
        className="relative flex min-h-screen flex-col justify-center overflow-hidden px-6 pt-24 pb-24 md:px-16 md:pb-28"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 15% 20%, ${hexToRgba(C.pink, 0.18)}, transparent 45%), radial-gradient(circle at 85% 75%, ${hexToRgba(C.teal, 0.14)}, transparent 45%)`,
          }}
        />

        <span
          className="float-tag absolute hidden rounded-full px-4 py-1.5 text-xs uppercase sm:block"
          style={{ left: "6%", top: "22%", letterSpacing: "0.12em", border: `1px solid ${hexToRgba(C.lime, 0.4)}`, backgroundColor: hexToRgba(C.lime, 0.1), color: C.lime, "--r": "-6deg" }}
        >
          No Scoreboards
        </span>
        <span
          className="float-tag absolute hidden rounded-full px-4 py-1.5 text-xs uppercase sm:block"
          style={{ right: "8%", top: "16%", letterSpacing: "0.12em", border: `1px solid ${hexToRgba(C.pink, 0.4)}`, backgroundColor: hexToRgba(C.pink, 0.1), color: C.pink, "--r": "4deg", animationDelay: "1.2s" }}
        >
          Just Energy
        </span>
        <span
          className="float-tag absolute hidden rounded-full px-4 py-1.5 text-xs uppercase md:block"
          style={{ bottom: "26%", right: "12%", letterSpacing: "0.12em", border: `1px solid ${hexToRgba(C.teal, 0.4)}`, backgroundColor: hexToRgba(C.teal, 0.1), color: C.teal, "--r": "-3deg", animationDelay: "2.1s" }}
        >
          All Skill Levels
        </span>

        <div
          className="mb-6 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs uppercase"
          style={{ letterSpacing: "0.15em", border: `1px solid ${hexToRgba(C.cream, 0.15)}`, color: hexToRgba(C.cream, 0.6) }}
        >
          <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.pink }} />
          Est. Delhi NCR
        </div>

        <h1 className="display select-none text-6xl leading-none tracking-tight sm:text-8xl md:text-9xl">
          {heroWords.map((w, idx) => {
            const shift = wordShift[idx] || { x: 0, y: 0 };
            const isMagenta = idx === 1;
            const breakBefore = idx === 2; // start new line before "SPORTS"
            return (
              <React.Fragment key={w}>
                {breakBefore && <br />}
                {idx === 0 || idx === 2 ? null : null}
                <span
                  ref={(el) => (wordRefs.current[idx] = el)}
                  style={{
                    display: "inline-block",
                    transform: `translate(${shift.x}px, ${shift.y}px)`,
                    transition: "transform 0.15s ease-out",
                    color: isMagenta ? C.pink : C.cream,
                    marginRight: "1.5rem",
                  }}
                >
                  {w}
                </span>
                {idx === 0 && <br />}
              </React.Fragment>
            );
          })}
        </h1>

        <p className="mt-8 max-w-xl text-base leading-relaxed md:text-lg" style={{ color: hexToRgba(C.cream, 0.6) }}>
          Pickleball. Badminton. Yoga. Dance. Horse riding. No leaderboard, no
          ego, no dress code — just girls showing up for themselves, one
          weekend at a time.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-5">
          <a
            href={LINKS.pass}
            target="_blank"
            rel="noreferrer"
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-8 py-4 text-sm font-semibold uppercase tracking-widest transition-transform duration-300 hover:scale-105"
            style={{ backgroundColor: C.pink, color: "white", boxShadow: `0 0 40px ${hexToRgba(C.pink, 0.45)}` }}
          >
            Claim Your Pass
            <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>

        <div
          className="absolute bottom-6 left-6 right-6 flex items-center gap-2 rounded-full px-4 py-2 text-xs md:left-16 md:w-fit"
          style={{ border: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.05), color: hexToRgba(C.cream, 0.7), backdropFilter: "blur(6px)" }}
        >
          <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "#F43F5E" }} />
          <span className="tabular-nums">{TICKER_ITEMS[tickerIndex]}</span>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 02 — MANIFESTO                                               */}
      {/* ============================================================ */}
      <section id="manifesto" className="relative overflow-hidden py-32 md:py-44">
        <div
          className="marquee-track absolute left-0 top-8 flex w-max gap-8 whitespace-nowrap text-6xl font-black uppercase md:text-8xl"
          style={{ color: hexToRgba(C.cream, 0.05), transform: "rotate(-2deg)" }}
        >
          {Array(2)
            .fill("Safe Spaces · No Judgment · Show Up Solo · Leave With Friends · ")
            .map((t, i) => (
              <span key={i} className="display">{t}</span>
            ))}
        </div>

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="display text-3xl leading-tight tracking-tight sm:text-4xl md:text-5xl" style={{ color: C.cream }}>
            Safe, comfortable spaces to <span style={{ color: C.lime }}>move</span>,{" "}
            <span style={{ color: C.teal }}>play</span>, and try something new —{" "}
            <span style={{ color: C.pink }}>without being stared at or judged.</span>
          </p>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 03 — PROOF STRIP                                             */}
      {/* ============================================================ */}
      <section className="relative py-14" style={{ borderTop: `1px solid ${hexToRgba(C.cream, 0.1)}`, borderBottom: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.02) }}>
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
          {[
            ["3", "Cities"],
            ["7+", "Sports"],
            ["50+", "Sessions / Month"],
            ["1000s", "Showing Up"],
          ].map(([num, label]) => (
            <div key={label}>
              <div className="display text-4xl md:text-5xl" style={{ color: C.pink }}>{num}</div>
              <div className="mt-2 text-xs uppercase" style={{ letterSpacing: "0.15em", color: hexToRgba(C.cream, 0.5) }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 04 — THE COURT / SPORT SWITCHER                              */}
      {/* ============================================================ */}
      <section
        id="court"
        className="relative overflow-hidden py-28 transition-colors duration-700 md:py-36"
        style={{ background: `radial-gradient(circle at 20% 10%, ${hexToRgba(sport.accent, 0.13)}, transparent 55%), ${C.obsidian}` }}
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14">
            <span className="text-xs uppercase" style={{ letterSpacing: "0.2em", color: hexToRgba(C.cream, 0.4) }}>The Court</span>
            <h2 className="display mt-2 text-4xl md:text-6xl">Pick Your Game</h2>
          </div>

          <div className="no-scrollbar mb-12 flex gap-3 overflow-x-auto pb-2">
            {SPORTS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActiveSport(i)}
                className="shrink-0 rounded-full px-5 py-2 text-xs uppercase transition-all duration-300"
                style={{
                  letterSpacing: "0.12em",
                  border: `1px solid ${i === activeSport ? s.accent : hexToRgba(C.cream, 0.15)}`,
                  backgroundColor: i === activeSport ? hexToRgba(s.accent, 0.15) : "transparent",
                  color: i === activeSport ? s.accent : hexToRgba(C.cream, 0.5),
                }}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div key={sport.id} className="fade-in grid grid-cols-1 gap-6 md:grid-cols-5">
            <div
              className="relative col-span-3 flex flex-col justify-end overflow-hidden rounded-3xl p-8 transition-transform duration-300 hover:-translate-y-1"
              style={{ minHeight: 320, border: `1px solid ${hexToRgba(sport.accent, 0.3)}`, background: `linear-gradient(160deg, ${hexToRgba(sport.accent, 0.15)}, ${hexToRgba(C.cream, 0.02)})` }}
            >
              <span
                className="pulse-dot absolute right-6 top-6 rounded-full px-3 py-1 text-xs font-semibold uppercase"
                style={{ letterSpacing: "0.1em", backgroundColor: hexToRgba(sport.accent, 0.2), color: sport.accent }}
              >
                {sport.tag}
              </span>
              <h3 className="display text-3xl md:text-4xl">{sport.name}</h3>
              <p className="mt-3 max-w-md leading-relaxed" style={{ color: hexToRgba(C.cream, 0.6) }}>{sport.blurb}</p>
            </div>

            <div className="col-span-2 flex flex-col gap-4">
              <div className="flex-1 rounded-3xl p-6" style={{ border: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.03) }}>
                <span className="text-xs uppercase" style={{ letterSpacing: "0.15em", color: hexToRgba(C.cream, 0.4) }}>Where</span>
                <p className="display mt-2 text-xl">{sport.where}</p>
              </div>
              <div className="flex-1 rounded-3xl p-6" style={{ border: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.03) }}>
                <span className="text-xs uppercase" style={{ letterSpacing: "0.15em", color: hexToRgba(C.cream, 0.4) }}>When</span>
                <p className="display mt-2 text-xl">{sport.when}</p>
              </div>
              <a
                href={LINKS.pass}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-3xl px-6 py-4 text-sm uppercase transition-colors"
                style={{ letterSpacing: "0.1em", border: `1px solid ${hexToRgba(sport.accent, 0.4)}`, color: sport.accent }}
              >
                Reserve a Spot <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 05 — THE PASS                                                */}
      {/* ============================================================ */}
      <section id="pass" className="relative py-28 md:py-36" style={{ backgroundColor: C.cream, color: "#09090B" }}>
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
            <div>
              <span className="text-xs uppercase" style={{ letterSpacing: "0.2em", color: "rgba(0,0,0,0.4)" }}>How SWAG Works</span>
              <h2 className="display mt-2 text-4xl leading-none md:text-6xl">Three Steps.<br />Zero Pressure.</h2>
              <p className="mt-5 max-w-md leading-relaxed" style={{ color: "rgba(0,0,0,0.6)" }}>
                Drag through the steps below — this is genuinely all it takes
                to go from lurking on Instagram to being on a real court this
                weekend.
              </p>
            </div>

            <div
              onMouseMove={handleFoilMove}
              className="relative overflow-hidden rounded-3xl p-8 shadow-2xl"
              style={{ border: "1px solid rgba(0,0,0,0.1)", backgroundColor: C.obsidian, color: "white" }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{ background: `radial-gradient(500px circle at ${foilPos.x}% ${foilPos.y}%, rgba(255,255,255,0.18), transparent 45%)` }}
              />
              <span className="text-xs uppercase" style={{ letterSpacing: "0.2em", color: "rgba(255,255,255,0.4)" }}>Membership</span>
              <h3 className="display mt-3 text-3xl">SWAG Club Pass</h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
                One pass. Every sport. Every weekend. Full access to the SWAG
                calendar across Delhi NCR.
              </p>
              <a
                href={LINKS.pass}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-widest"
                style={{ backgroundColor: C.pink, color: "white" }}
              >
                <Ticket size={15} /> Get the Pass
              </a>
            </div>
          </div>

          <div
            ref={passTrackRef}
            onMouseDown={onDragStart}
            onMouseMove={onDragMove}
            onMouseUp={onDragEnd}
            onMouseLeave={onDragEnd}
            onTouchStart={onDragStart}
            onTouchMove={onDragMove}
            onTouchEnd={onDragEnd}
            className="no-scrollbar flex cursor-grab gap-6 overflow-x-auto active:cursor-grabbing"
          >
            {STEPS.map((s) => (
              <div
                key={s.n}
                className="flex-1 select-none rounded-3xl p-8 shadow-sm"
                style={{ minWidth: 260, border: "1px solid rgba(0,0,0,0.1)", backgroundColor: "white" }}
              >
                <span className="display text-5xl" style={{ color: C.pink }}>{s.n}</span>
                <h4 className="display mt-4 text-xl">{s.title}</h4>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "rgba(0,0,0,0.6)" }}>{s.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 06 — PROOF / VOICES                                          */}
      {/* ============================================================ */}
      <section className="relative py-28 md:py-36">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <span className="text-xs uppercase" style={{ letterSpacing: "0.2em", color: hexToRgba(C.cream, 0.4) }}>From the Group Chat</span>
          <h2 className="display mt-2 text-4xl md:text-6xl">Real Talk</h2>
        </div>

        <div className="mx-auto mt-16 flex max-w-4xl flex-col items-center justify-center gap-6 px-6 md:flex-row">
          {[
            { quote: "Showed up alone to my first pickleball session terrified. Left with three numbers saved and a badminton plan for Saturday.", name: "— Delhi, SWAG member" },
            { quote: "No one cared that I'd never held a racquet. Everyone cared that I showed up.", name: "— Gurugram, SWAG member" },
            { quote: "It's the only 'fitness' thing I've stuck with because it never felt like fitness.", name: "— Jaipur, SWAG member" },
          ].map((c, i) => (
            <div
              key={i}
              className="w-full max-w-xs rounded-2xl p-6 transition-transform duration-500 hover:-translate-y-2"
              style={{ border: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.03), transform: `rotate(${(i - 1) * 4}deg)` }}
            >
              <p className="text-sm leading-relaxed" style={{ color: hexToRgba(C.cream, 0.7) }}>“{c.quote}”</p>
              <p className="mt-4 text-xs uppercase tracking-widest" style={{ color: hexToRgba(C.cream, 0.4) }}>{c.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 07 — ASK US (FAQ as chat)                                    */}
      {/* ============================================================ */}
      <section id="ask" className="relative py-28 md:py-36">
        <div className="mx-auto max-w-2xl px-6">
          <div className="mb-12 text-center">
            <span className="text-xs uppercase" style={{ letterSpacing: "0.2em", color: hexToRgba(C.cream, 0.4) }}>Still Unsure?</span>
            <h2 className="display mt-2 text-4xl md:text-6xl">Ask Us Anything</h2>
          </div>

          <div className="rounded-3xl p-4 md:p-8" style={{ border: `1px solid ${hexToRgba(C.cream, 0.1)}`, backgroundColor: hexToRgba(C.cream, 0.02) }}>
            {FAQS.map((f, i) => (
              <div key={i} className="mb-4 last:mb-0">
                <button
                  onClick={() => openFAQ(i)}
                  className="flex w-fit items-center gap-3 rounded-3xl px-5 py-3 text-left text-sm transition-colors"
                  style={{ maxWidth: "85%", borderBottomLeftRadius: "0.375rem", backgroundColor: hexToRgba(C.cream, 0.1), color: hexToRgba(C.cream, 0.9) }}
                >
                  {f.q}
                  {activeFAQ === i ? (
                    <X size={14} className="shrink-0" style={{ color: hexToRgba(C.cream, 0.5) }} />
                  ) : (
                    <Plus size={14} className="shrink-0" style={{ color: hexToRgba(C.cream, 0.5) }} />
                  )}
                </button>

                {activeFAQ === i && (
                  <div
                    className="mt-2 ml-4 flex w-fit items-center rounded-3xl px-5 py-3 text-sm md:ml-8"
                    style={{ maxWidth: "85%", borderBottomRightRadius: "0.375rem", backgroundColor: hexToRgba(C.pink, 0.15), color: "#ffd6ea" }}
                  >
                    {typing ? (
                      <span className="flex gap-1">
                        <span className="type-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.pink }} />
                        <span className="type-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.pink, animationDelay: "0.2s" }} />
                        <span className="type-dot h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.pink, animationDelay: "0.4s" }} />
                      </span>
                    ) : (
                      f.a
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 08 — EXIT                                                    */}
      {/* ============================================================ */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden px-6 py-24 text-center" style={{ minHeight: "80vh" }}>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 100%, ${hexToRgba(C.pink, 0.25)}, transparent 60%)` }}
        />
        <h2 className="display text-5xl leading-none sm:text-7xl md:text-8xl">
          YOUR SCOREBOARD
          <br />
          <span style={{ color: C.pink }}>DOESN'T MATTER HERE.</span>
        </h2>

        <div className="relative z-10 mt-14 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          <a
            href={LINKS.pass}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-3 rounded-2xl px-6 py-8 transition-transform hover:-translate-y-1"
            style={{ border: `1px solid ${hexToRgba(C.pink, 0.3)}`, backgroundColor: hexToRgba(C.pink, 0.1) }}
          >
            <Ticket size={22} style={{ color: C.pink }} />
            <span className="text-xs uppercase tracking-widest">Claim Pass</span>
          </a>
          <a
            href={LINKS.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-3 rounded-2xl px-6 py-8 transition-transform hover:-translate-y-1"
            style={{ border: `1px solid ${hexToRgba(C.lime, 0.3)}`, backgroundColor: hexToRgba(C.lime, 0.1) }}
          >
            <MessageCircle size={22} style={{ color: C.lime }} />
            <span className="text-xs uppercase tracking-widest">WhatsApp Us</span>
          </a>
          <a
            href={LINKS.instagram}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-3 rounded-2xl px-6 py-8 transition-transform hover:-translate-y-1"
            style={{ border: `1px solid ${hexToRgba(C.teal, 0.3)}`, backgroundColor: hexToRgba(C.teal, 0.1) }}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="lucide lucide-instagram"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
            </svg>
            <span className="text-xs uppercase tracking-widest">Follow Along</span>
          </a>
        </div>

        <p className="relative z-10 mt-16 text-xs uppercase" style={{ letterSpacing: "0.15em", color: hexToRgba(C.cream, 0.3) }}>
          SWAG · Sweat Like A Girl · Delhi NCR
        </p>
      </section>
    </div>
  );
}
