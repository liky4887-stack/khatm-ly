import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
export const EASE = [0.16, 1, 0.3, 1] as const;
export function useTyped(text: string, start = 500, speed = 70) {
  const rm = useReducedMotion();
  const [n, setN] = useState(rm ? text.length : 0);
  useEffect(() => {
    if (rm) { setN(text.length); return; }
    let i = 0, t: any;
    const tick = () => { i++; setN(i); if (i < text.length) t = setTimeout(tick, speed + Math.random() * 40); };
    t = setTimeout(tick, start);
    return () => clearTimeout(t);
  }, [text]);
  return { shown: text.slice(0, n), done: n >= text.length };
}
export function Pull({ text, className = "", delay = 0, style }: { text: string; className?: string; delay?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const on = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  return <span ref={ref} className={className} style={{ display: "inline-flex", flexWrap: "wrap", columnGap: "0.28em", ...style }}>
    {text.split(" ").map((w, i) => <span key={i} style={{ overflow: "hidden", display: "inline-block", paddingBottom: "0.12em", marginBottom: "-0.12em" }}><motion.span style={{ display: "inline-block" }} initial={{ y: "110%", opacity: 0 }} animate={on ? { y: 0, opacity: 1 } : {}} transition={{ duration: 0.7, delay: delay + i * 0.07, ease: EASE }}>{w}</motion.span></span>)}
  </span>;
}
export function Rev({ children, delay = 0, y = 26, className = "", style }: { children: ReactNode; delay?: number; y?: number; className?: string; style?: CSSProperties }) {
  return <motion.div className={className} style={style} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.8, delay, ease: EASE }}>{children}</motion.div>;
}
export function useFine() { const [f, setF] = useState(false); useEffect(() => { setF(matchMedia("(pointer:fine) and (min-width:900px)").matches); }, []); return f; }
export function usePointer(enabled: boolean) {
  const [p, setP] = useState({ x: 0, y: 0 });
  useEffect(() => { if (!enabled) return; const h = (e: PointerEvent) => setP({ x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }); addEventListener("pointermove", h); return () => removeEventListener("pointermove", h); }, [enabled]);
  return p;
}
