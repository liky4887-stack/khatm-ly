import { useEffect } from "react";
/** Soft accent light that trails the pointer on the landing. Fine pointers only, off under reduced motion, paused when the tab is hidden. */
export function Glow({ color }: { color: string }) {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = document.createElement("div"); el.setAttribute("aria-hidden", "true"); el.id = "fx-glow";
    el.style.cssText = "position:fixed;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;pointer-events:none;z-index:1;opacity:0;transition:opacity .5s;background:radial-gradient(circle," + color + "26 0%," + color + "00 62%)";
    document.body.appendChild(el);
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, last = 0, raf = 0, lx = -1, ly = -1;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const k = 1 - Math.exp(-dt / 0.14);
      x += (tx - x) * k; y += (ty - y) * k;
      const rx = Math.round(x), ry = Math.round(y);
      if (rx !== lx || ry !== ly) { el.style.transform = "translate(" + rx + "px," + ry + "px)"; lx = rx; ly = ry; }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 && !document.hidden ? requestAnimationFrame(tick) : 0; if (!raf) last = 0;
    };
    const mv = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; el.style.opacity = "1"; if (!raf) raf = requestAnimationFrame(tick); };
    const lv = () => { el.style.opacity = "0"; };
    addEventListener("pointermove", mv, { passive: true }); document.addEventListener("pointerleave", lv);
    return () => { removeEventListener("pointermove", mv); document.removeEventListener("pointerleave", lv); cancelAnimationFrame(raf); el.remove(); };
  }, [color]);
  return <style>{`@media (pointer:fine) and (prefers-reduced-motion:no-preference){.fy-primary,.fy-ghost,.pill,button[class*="bg-primary"]{transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s cubic-bezier(.16,1,.3,1)}.fy-primary:hover,.fy-ghost:hover,.pill:hover,button[class*="bg-primary"]:hover{transform:translateY(-2px)}.fy-primary:active,.fy-ghost:active,.pill:active,button[class*="bg-primary"]:active{transform:translateY(0) scale(.98)}}`}</style>;
}

/** Inner-app polish: cards rise in once as they enter view, empty notes become real empty states, hover/focus depth. Transform and opacity only. Off under reduced motion; hover only on fine pointers. */
export function Inner({ color }: { color: string }) {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<Element>();
    const io = calm || !("IntersectionObserver" in window) ? null : new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { (e.target as HTMLElement).classList.add("fx-in"); io!.unobserve(e.target); } }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    let t = 0;
    const scan = () => {
      t = 0;
      document.querySelectorAll("main section, main article, #root section").forEach((el) => {
        if (seen.has(el) || el.closest("header,nav,footer")) return; seen.add(el);
        if (!io) return;
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.9) return;
        el.classList.add("fx-pre"); io.observe(el);
      });
      document.querySelectorAll("main p, #root p").forEach((p) => {
        if (p.classList.contains("fx-empty") || p.children.length > 0) return;
        const s = (p.textContent || "").trim();
        if (s.length < 90 && /^لا (توجد|يوجد)[^.]*(بعد|ملغاة|جهات)/.test(s)) p.classList.add("fx-empty");
      });
    };
    const q = () => { if (!t) t = window.setTimeout(scan, 80); };
    const mo = new MutationObserver(q); mo.observe(document.getElementById("root")!, { childList: true, subtree: true });
    scan();
    return () => { mo.disconnect(); io?.disconnect(); clearTimeout(t); };
  }, []);
  return <style>{`
input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select{border-radius:16px!important;border-width:1.5px!important}
input:not([type=checkbox]):not([type=radio]):not([type=file]),select{min-height:52px}
label>span:first-child,label>b:first-child{font-weight:600}
main article,main section[class*="rounded"]{border-radius:24px}
@media print{.fx-empty{border-color:#000}}
.fx-empty{border:1.5px dashed ${color};border-radius:18px;padding:22px 18px;text-align:center;line-height:1.9;background:#ffffff;position:relative}
.fx-empty::before{content:"";display:block;width:36px;height:36px;margin:0 auto 10px;border-radius:50%;border:1.5px solid ${color};background:radial-gradient(circle,${color}55 0 3px,transparent 4px)}
@media (prefers-reduced-motion:no-preference){
.fx-pre{opacity:.001;transform:translateY(16px)}
.fx-pre.fx-in{opacity:1;transform:none;transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}
input,textarea,select{transition:box-shadow .3s cubic-bezier(.16,1,.3,1),border-color .3s cubic-bezier(.16,1,.3,1)}
input:focus-visible,textarea:focus-visible,select:focus-visible{box-shadow:0 0 0 4px ${color}33}
}
@media (pointer:fine) and (prefers-reduced-motion:no-preference){
main article,main section[class*="rounded"]{transition:box-shadow .4s cubic-bezier(.16,1,.3,1),transform .4s cubic-bezier(.16,1,.3,1)}
main article:hover{box-shadow:0 14px 34px -18px ${color}aa;transform:translateY(-2px)}
tbody tr{transition:background-color .25s}
}`}</style>;
}
