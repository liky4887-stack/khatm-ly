import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useAnimate, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react";
import type { LucideIcon } from "./icons";
export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];


export const STYLE = `
.fy-root{
  --fy-950:color-mix(in srgb,var(--fy-a) 46%,#0b1d2a);--fy-800:color-mix(in srgb,var(--fy-a) 76%,#0b1d2a);
  --fy-700:var(--fy-a);--fy-600:color-mix(in oklab,var(--fy-a) 86%,#ffffff);
  --fy-400:color-mix(in oklab,var(--fy-a) 60%,#ffffff);--fy-100:color-mix(in oklab,var(--fy-a) 13%,#ffffff);
  --background:#f6fbfe;--muted:#ffffff;--card:#ffffff;--card-foreground:#0b1d2a;--foreground:#0b1d2a;
  --muted-foreground:#1e638e;--border:#e9f5fc;--ring:var(--fy-600);
  --fy-faint:#2d79a8;--fy-hatch:#519fcc;--fy-text:var(--fy-800);--fy-mark:var(--fy-700);--fy-strong:var(--fy-950);
  --fy-line:var(--fy-950);--fy-soft:var(--fy-100);--fy-mark-bg:#eaf6fc;
  --fy-amber:#3783b2;--fy-amber-bg:#ffffff;--fy-rose:#2672a1;--fy-rose-bg:#ffffff;
  --fy-shadow:0 1px 2px rgb(19 26 21/.04),0 8px 24px -12px rgb(19 26 21/.10);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(19 26 21/.35);
  --fy-deep:color-mix(in srgb,var(--fy-950) 55%,#0b1d2a);--fy-swirl:color-mix(in srgb,var(--fy-400) 22%,transparent);
  font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.45;color:var(--foreground);background:var(--background);
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.fy-root.fy-dark{
  --background:#0b1d2a;--muted:#0b1d2a;--card:#0c202e;--card-foreground:#fbfdfe;--foreground:#fbfdfe;
  --muted-foreground:#5facd8;--border:#123046;--fy-faint:#4f9ecb;--fy-hatch:#24709e;
  --fy-text:var(--fy-400);--fy-mark:var(--fy-400);--fy-strong:color-mix(in oklab,var(--fy-400) 38%,#ffffff);
  --fy-line:color-mix(in oklab,var(--fy-400) 60%,transparent);--fy-soft:color-mix(in oklab,var(--fy-a) 24%,#0c202e);
  --fy-mark-bg:color-mix(in oklab,var(--fy-a) 45%,transparent);
  --fy-amber:#93c9e8;--fy-amber-bg:rgb(240 180 90/.12);--fy-rose:#70b6dd;--fy-rose-bg:rgb(243 145 145/.12);
  --fy-shadow:0 1px 2px rgb(0 0 0/.3),0 14px 30px -16px rgb(0 0 0/.7);
  --fy-pop:0 0 0 1px var(--border),0 24px 60px -20px rgb(0 0 0/.8);color-scheme:dark;
}
.fy-root *,.fy-root *::before,.fy-root *::after{box-sizing:border-box}
.fy-focus:focus-visible{outline:none;box-shadow:0 0 0 3px var(--card),0 0 0 5px var(--fy-600)}
.fy-focus-in:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--fy-600)}
.fy-scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--fy-hatch) 55%,transparent) transparent}
.fy-noscroll{scrollbar-width:none}.fy-noscroll::-webkit-scrollbar{display:none}
.fy-primary{color:#ffffff;background:linear-gradient(180deg,var(--fy-700),var(--fy-950))}
.fy-primary:hover{background:linear-gradient(180deg,var(--fy-600),var(--fy-800))}
.fy-ghost{color:var(--foreground);background:var(--card);box-shadow:inset 0 0 0 1.5px var(--fy-line)}
.fy-ghost:hover{background:var(--fy-soft)}
.fy-chip{box-shadow:inset 0 0 0 1.5px var(--fy-line)}.fy-chip:hover{background:var(--fy-soft)}
.fy-hero{color:#ffffff;background:linear-gradient(135deg,var(--fy-800) 0%,var(--fy-950) 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--fy-950) 70%,transparent)}
.fy-hero::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 80% at 100% 100%,color-mix(in srgb,var(--fy-400) 28%,transparent),transparent 60%)}
.fy-swirl{position:relative;isolation:isolate;overflow:hidden;color:#ffffff;background:var(--fy-deep)}
.fy-swirl::before{content:"";position:absolute;inset:-40%;z-index:-1;background:
  repeating-radial-gradient(circle at 78% 70%,transparent 0 14px,var(--fy-swirl) 15px 16px),
  radial-gradient(70% 60% at 85% 85%,var(--fy-700),transparent 70%),
  radial-gradient(60% 50% at 10% 0%,var(--fy-950),transparent 70%)}
.fy-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2.4px,transparent 2.4px 8px);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--fy-hatch) 35%,transparent)}
.fy-sw-hatch{background:repeating-linear-gradient(-45deg,var(--fy-hatch) 0 2px,transparent 2px 5px);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fy-hatch) 40%,transparent)}
.fy-stem::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:10px;transform:translateX(-50%);background:var(--fy-hatch)}
.fy-grid{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));
  grid-template-areas:"s1 s2" "s3 s4" "an an" "re re" "pr pr" "tm tm" "pg pg" "tr tr"}
.fy-side{display:contents}
@media (min-width:768px){.fy-grid{gap:16px;grid-template-areas:"s1 s2" "s3 s4" "an an" "re pr" "tm tm" "pg tr"}}
@media (min-width:1280px){
  .fy-grid{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-areas:
    "s1 s1 s1 s2 s2 s2 s3 s3 s3 s4 s4 s4" "an an an an an an re re re sd sd sd" "tm tm tm tm tm pg pg pg pg sd sd sd"}
  .fy-grid{flex:1}
  .fy-side{display:flex;flex-direction:column;gap:16px;grid-area:sd;min-width:0}
  .fy-side>.fy-grow{flex:1}
}
.fy-kanban{display:grid;gap:14px;grid-template-columns:repeat(4,84%);align-items:start;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}
.fy-kanban>*{scroll-snap-align:start}
@media (min-width:768px){.fy-kanban{gap:16px;grid-template-columns:repeat(4,minmax(204px,1fr))}}
.fy-cal{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);grid-template-areas:"month" "agenda" "next"}
@media (min-width:768px){.fy-cal{gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"month month" "agenda next"}}
@media (min-width:1280px){.fy-cal{grid-template-columns:minmax(0,2fr) minmax(280px,1fr);grid-template-rows:auto 1fr;grid-template-areas:"month agenda" "month next";flex:1}}
.fy-pico{position:relative;flex:none;width:28px;height:28px;border-radius:8px}
.fy-pico-api{border-radius:4px;background:repeating-linear-gradient(-60deg,transparent 0 4px,#216d9b 4px 7px,transparent 7px 9px)}
.fy-pico-flow{border-radius:50%;background:conic-gradient(#4895c3 0 33%,#1d5b83 0 66%,#95cbe9 0)}
.fy-pico-dash{background:linear-gradient(#62aed9,#62aed9) 50% 0/6px 11px no-repeat,linear-gradient(#6eb4dd,#6eb4dd) 50% 100%/6px 11px no-repeat,linear-gradient(#3f8cba,#3f8cba) 0 50%/11px 6px no-repeat,linear-gradient(#69b2db,#69b2db) 100% 50%/11px 6px no-repeat}
.fy-pico-speed{border-radius:50%;background:conic-gradient(from 200deg,#7abbe0 0 50%,#5caad7 0 75%,transparent 0)}
.fy-pico-qa{background:radial-gradient(circle at 50% 30%,#428fbd 0 6px,transparent 6.5px),radial-gradient(circle at 28% 70%,#1e6592 0 6px,transparent 6.5px),radial-gradient(circle at 72% 70%,#1e608b 0 6px,transparent 6.5px)}
.fy-pico-new{border-radius:50%;background:radial-gradient(circle,var(--fy-400) 0 5px,transparent 5.5px),var(--fy-soft)}
.fy-tag-design{color:#226d9c;background:#ffffff}.fy-tag-backend{color:#1e6490;background:#ffffff}
.fy-tag-frontend{color:var(--fy-text);background:var(--fy-soft)}.fy-tag-qa{color:#216c9b;background:#fafdfe}
.fy-tag-marketing{color:#2c78a7;background:#ffffff}
.fy-dark .fy-tag-design{color:#83c1e3;background:rgb(243 156 200/.13)}.fy-dark .fy-tag-backend{color:#82c0e3;background:rgb(157 179 255/.13)}
.fy-dark .fy-tag-qa{color:#86c2e4;background:rgb(199 169 255/.13)}.fy-dark .fy-tag-marketing{color:#93c9e8;background:rgb(240 180 90/.13)}
.fy-k-meeting{--c:var(--fy-600)}.fy-k-team{--c:#216d9b}.fy-k-review{--c:#3783b2}.fy-k-deadline{--c:#2672a1}.fy-k-social{--c:#216c9b}
.fy-dark .fy-k-meeting{--c:var(--fy-400)}.fy-dark .fy-k-team{--c:#82c0e3}.fy-dark .fy-k-review{--c:#93c9e8}.fy-dark .fy-k-deadline{--c:#70b6dd}.fy-dark .fy-k-social{--c:#86c2e4}
.fy-evt{color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent)}
.fy-agenda{box-shadow:inset 4px 0 0 var(--c)}
.fy-root mark{background:var(--fy-mark-bg);color:inherit;border-radius:3px}
.fy-root input[type=date]::-webkit-calendar-picker-indicator{opacity:.6;cursor:pointer}
.fy-locked{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:768px){.fy-locked{gap:16px}}
@media (min-width:1280px){.fy-locked{grid-template-columns:minmax(300px,1fr) minmax(0,2fr);flex:1}}
.fy-set{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
@media (min-width:768px){.fy-set{gap:16px;grid-template-columns:220px minmax(0,1fr)}}
@media (min-width:1280px){.fy-set{grid-template-columns:260px minmax(0,1fr);max-width:1080px}}
.fy-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,minmax(0,1fr));grid-template-columns:repeat(20,minmax(0,1fr));gap:3px}
@media (prefers-reduced-motion:reduce){.fy-root *,.fy-root *::before,.fy-root *::after{transition-duration:.01ms!important;animation:none!important}}
/* khatm editorial skin: paper, ink, offset shadows (matches the landing) */
.fy-root{--background:#ffffff;--card:#ffffff;--muted:#feffff;--border:rgba(12,32,46,.2);--fy-line:#0c202e;--fy-shadow:-5px 6px 0 #0c202e;--fy-soft:#fcfdff;--fy-strong:#0c202e}
.fy-root .bg-card{border:1.5px solid #0c202e}
.fy-root .bg-card.rounded-full{box-shadow:-2px 3px 0 #0c202e}
.fy-root input:not([type=checkbox]):not([type=file]):not([type=radio]),.fy-root select,.fy-root textarea{background:#ffffff!important;box-shadow:inset 0 0 0 1.5px rgba(12,32,46,.5)!important}
.fy-root input:focus,.fy-root select:focus,.fy-root textarea:focus{box-shadow:inset 0 0 0 2px var(--fy-a)!important;outline:none}
.fy-dark input:not([type=checkbox]):not([type=file]):not([type=radio]),.fy-dark select,.fy-dark textarea{background:#0b1d2a!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)!important;color:#fbfdfe}
.fy-root .rounded-\\[20px\\]{border-radius:14px}
.fy-primary{color:#ffffff;background:#0c202e;box-shadow:-3px 4px 0 var(--fy-a);font-weight:600;transition:transform .15s,box-shadow .15s,background .2s}
.fy-primary:hover{background:#133349;transform:translate(1px,-1px);box-shadow:-4px 5px 0 var(--fy-a)}
.fy-primary:active{transform:translate(-2px,3px);box-shadow:0 0 0 var(--fy-a)}
.fy-ghost{background:transparent}
.fy-hero{background:#0c202e;box-shadow:-5px 6px 0 var(--fy-a)}
.fy-hero::after{background:radial-gradient(90% 80% at 100% 100%,color-mix(in srgb,var(--fy-a) 40%,transparent),transparent 60%)}
.fy-swirl{background:#0c202e}
.fy-root.fy-dark{--background:#0b1d2a;--card:#0c202e;--muted:#0b1d2a;--border:#123046;--fy-line:color-mix(in oklab,var(--fy-400) 60%,transparent);--fy-shadow:-5px 6px 0 rgba(11,29,42,.6)}
.fy-dark .bg-card{border-color:rgba(255,255,255,.18)}
.fy-dark .fy-primary{color:#0c202e;background:#fbfdfe;box-shadow:-3px 4px 0 var(--fy-400)}
.fy-dockon{color:#ffffff}.fy-dark .fy-dockon{color:#0c202e}
.fy-dark .fy-primary:hover{background:#ffffff}
.fy-dark .fy-hero{background:#133349;box-shadow:-5px 6px 0 rgba(11,29,42,.6)}
`;

export const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
  exit: { opacity: 0, y: 14, transition: { duration: 0.22, ease: E_IN } },
};
export const cardV: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: E_OUT } },
};
export const fileV: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: E_OUT } },
};
export const rowV: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { duration: 0.55, ease: E_OUT, delay: 0.55 + i * 0.045 } }),
};

export function Avatar({ name, tint, size = 44, ring }: { name: string; tint: string; size?: number; ring?: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full font-semibold tracking-[0.02em] text-[rgb(19_26_21/0.78)]"
      style={{ width: size, height: size, background: tint, fontSize: Math.round(size * 0.31), boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
    >
      {initials(name)}
    </span>
  );
}

export function Magnetic({ children, className = "", onClick, label }: { children: ReactNode; className?: string; onClick: () => void; label?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.25);
        my.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={`fy-focus inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition-[background-color,box-shadow,color] duration-200 ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function useCountUp(to: number, { duration = 0.6, delay = 0.1 }: { duration?: number; delay?: number } = {}) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  const cur = useRef(reduce ? to : 0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);
  return v;
}

export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const v = useCountUp(value);
  return (
    <>
      {Math.round(v)}
      {suffix}
    </>
  );
}

export function Card({ children, className = "", area, label, lift, as = "section" }: { children: ReactNode; className?: string; area?: string; label?: string; lift?: boolean; as?: "section" | "article" }) {
  const Comp = as === "article" ? motion.article : motion.section;
  return (
    <Comp
      variants={cardV}
      aria-label={label}
      whileHover={lift ? { y: -2, transition: { duration: 0.2, ease: E_OUT } } : undefined}
      style={area ? { gridArea: area } : undefined}
      className={`relative min-w-0 rounded-[20px] bg-card p-[18px] shadow-[var(--fy-shadow)] sm:p-5 ${className}`}
    >
      {children}
    </Comp>
  );
}

export function CardTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[18px] font-medium tracking-[-0.02em]">
      {children}
    </h2>
  );
}

export function Chip({ children, onClick, icon: Icon }: { children: ReactNode; onClick: () => void; icon: LucideIcon }) {
  return (
    <button type="button" onClick={onClick} className="fy-chip fy-focus inline-flex h-9 flex-none items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors">
      <Icon className="h-[15px] w-[15px]" strokeWidth={2} />
      {children}
    </button>
  );
}

export function Seg<T extends string>({ options, value, onChange, label, id }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; id: string }) {
  return (
    <div role="group" aria-label={label} className="fy-noscroll relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-card p-[5px] shadow-[var(--fy-shadow)]">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`fy-focus-in relative h-10 flex-none whitespace-nowrap rounded-full px-[18px] text-sm font-medium transition-colors duration-200 ${on ? "text-[#ffffff]" : "text-muted-foreground hover:text-foreground"}`}
          >
            {on ? <motion.span layoutId={`${id}-pill`} className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}


const initials = (n: string) => n.trim().slice(0, 1);
export const initials2 = (n: string) => n.trim().slice(0, 1);
export function RiseTitle({ text, id }: { text: string; id: string }) {
  const words = text.split(" ");
  return (
    <h1 id={id} aria-label={text} className="font-display text-[34px] font-bold leading-[1.45] sm:text-[40px] xl:text-[46px]">
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
          <motion.span className="inline-block" initial={{ y: "115%" }} animate={{ y: "0%" }} transition={{ duration: 0.85, ease: E_P4, delay: 0.05 + i * 0.09 }}>
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}
export function ViewHead({ title, sub, id, children }: { title: string; sub: string; id: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 sm:mb-6 sm:px-0">
      <div>
        <RiseTitle text={title} id={id} />
        <motion.p variants={fileV} className="mt-1 text-[16px] leading-[1.9] text-muted-foreground">{sub}</motion.p>
      </div>
      {children ? <motion.div variants={fileV} className="flex w-full flex-wrap gap-3 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">{children}</motion.div> : null}
    </div>
  );
}
export const FONT_CSS = `
@font-face{font-family:"Plex";font-weight:400;font-display:swap;src:url(./fonts/readex-pro-arabic-400-normal.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:"Plex";font-weight:500;font-display:swap;src:url(./fonts/readex-pro-arabic-500-normal.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:"Plex";font-weight:600;font-display:swap;src:url(./fonts/readex-pro-arabic-600-normal.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:"Plex";font-weight:700;font-display:swap;src:url(./fonts/readex-pro-arabic-700-normal.woff2) format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:"Plex";font-weight:400;font-display:swap;src:url(./fonts/readex-pro-latin-400-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:"Plex";font-weight:500 700;font-display:swap;src:url(./fonts/readex-pro-latin-600-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122}
@font-face{font-family:"Aref";font-weight:700;font-display:swap;src:url(./fonts/aref-ruqaa-arabic-700-normal.woff2) format("woff2")}
.fy-root{font-family:"Plex","Segoe UI",Tahoma,sans-serif;font-size:16px;line-height:1.7}
.font-display{font-family:"Aref","Plex",serif}
.fy-wm{font-family:"Aref","Plex",serif;font-weight:700;line-height:1.7}
.fy-root h1,.fy-root h2,.fy-root p{letter-spacing:0}
`;
