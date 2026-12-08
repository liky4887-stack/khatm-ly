import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { WM_PATH } from "./wm";
import * as C from "./core";
import { Pull, Rev, useFine, EASE } from "./landkit";
const STEPS = [["أنشئ مفتاح جهتك", "من صفحة الإصدار تنشئ مفتاحاً داخل متصفحك. المفتاح الخاص لا يغادر جهازك، فاحفظ نسخته."], ["وقّع وثيقة أو دفعة", "اكتب بيانات الشهادة فتخرج برابط ورمز QR موقّعين. ويمكن توقيع قائمة كاملة مرة واحدة."], ["يتحقق أي شخص", "يمسح الرمز أو يلصق الرابط فيرى فوراً: أصلية أم عُدّلت أم أُلغيت أم من جهة غير معروفة."]];
const LIMITS = ["التوقيع يثبت أن الوثيقة لم تتغير وأنها صدرت ممن يملك المفتاح، ولا يثبت أن الجهة حقيقية.", "الاعتماد على جهة بعينها يحتاج سجلاً تديره سلطة موثوقة. سجل المستودع فارغ الآن.", "الجهات التي تضيفها من جهازك تُحفظ على جهازك فقط. نموذج أولي يعمل فعلاً، وليس له مستخدمون ولا جهات مسجّلة."];
const STATES = [
  { k: "ok", t: "وثيقة أصلية", s: "التوقيع سليم والجهة مسجّلة والوثيقة غير ملغاة.", c: "#1f6a99", bg: "#feffff", g: "✓" },
  { k: "bad", t: "تم التلاعب بها", s: "البيانات لا تطابق التوقيع. تغيّر حرف واحد يكفي.", c: "#216c9b", bg: "#f8fcfe", g: "✕" },
  { k: "rev", t: "ألغتها الجهة", s: "التوقيع سليم، لكن الجهة سحبت الوثيقة لاحقاً.", c: "#3986b4", bg: "#fdfeff", g: "!" },
  { k: "unk", t: "جهة غير معروفة", s: "الجهة ليست في سجل الجهات، فلا يمكن الحكم على الأصالة.", c: "#1f6997", bg: "#f8fcfe", g: "؟" },
];
const LINES = ["١. فحص التوقيع الرقمي على الوثيقة", "٢. البحث عن الجهة في سجل الجهات", "٣. مطابقة الرقم مع قائمة الإلغاء", "٤. النتيجة: أصلية أو عُدّلت أو أُلغيت"];
const CSS = `
.K{--paper:#ffffff;--ink:#0c202e;--mut:#1f6694;--acc:#1f6a99;--gold:#3986b4;--rule:rgba(12,32,46,.16);background:var(--paper);color:var(--ink);font-family:"Plex","Segoe UI",Tahoma,sans-serif;min-height:100vh;overflow-x:clip;position:relative}
.K *{box-sizing:border-box}
.K .mono{font-family:"Plex",monospace;letter-spacing:0;font-size:13px;color:var(--mut);font-weight:500}
.K .out{fill:transparent;stroke:var(--ink);stroke-width:6;stroke-linejoin:round}
.K .fillw{fill:var(--ink)}
.K .cta{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:12px;border:1.5px solid var(--ink);border-radius:99px;padding:5px 24px 5px 5px;font:600 16px "Plex",sans-serif;color:var(--ink);text-decoration:none;background:transparent;z-index:0;transition:color .35s}
.K .cta.pad{padding:5px 5px 5px 24px}
.K .cta::before{content:"";position:absolute;inset:0;background:var(--ink);transform:scale(0);border-radius:99px;transform-origin:var(--ox,100%) 50%;transition:transform .5s cubic-bezier(.16,1,.3,1);z-index:-1}
.K .cta:hover{color:var(--paper)}.K .cta:hover::before{transform:scale(2.2)}
.K .cta i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--acc);color:#ffffff;font-style:normal}
.K a:focus-visible,.K button:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.K .sec{padding:90px 20px;max-width:1120px;margin:0 auto}
.K .cert{position:relative;width:min(78vw,330px);aspect-ratio:3/4.1;border-radius:6px 16px 16px 6px;background:#ffffff;border:1.5px solid var(--ink);padding:22px;box-shadow:-10px 14px 0 rgba(12,32,46,.9);display:flex;flex-direction:column}
.K .cert::before{content:"";position:absolute;inset-block:0;inset-inline-end:-1px;width:12px;background:linear-gradient(90deg,rgba(12,32,46,.18),transparent)}
.K .cert::after{content:"";position:absolute;inset:8px;border:1px solid var(--rule);border-radius:3px 10px 10px 3px;pointer-events:none}
.K .sk{display:block;height:9px;border-radius:9px;background:rgba(12,32,46,.12)}
.K .arr{width:48px;height:48px;border-radius:50%;border:1.5px solid var(--ink);background:transparent;color:var(--ink);font-size:20px;cursor:pointer;display:grid;place-items:center;transition:background .25s,color .25s}
.K .arr:hover{background:var(--ink);color:var(--paper)}
@media(max-width:700px){.K .hide-sm{display:none}}
`;
function Cert({ st, qr }: { st: typeof STATES[number]; qr: string }) {
  return <div className="cert">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 1 }}><span className="mono">شهادة موقّعة</span><span style={{ width: 38, height: 38, borderRadius: "50%", background: st.bg, color: st.c, border: `2px solid ${st.c}`, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 18 }}>{st.g}</span></div>
    <div style={{ display: "grid", gap: 10, margin: "26px 0 20px", position: "relative", zIndex: 1 }}><i className="sk" style={{ width: "56%", height: 14 }} /><i className="sk" style={{ width: "78%" }} /><i className="sk" style={{ width: "64%" }} /></div>
    <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, position: "relative", zIndex: 1 }}>
      <div style={{ background: "#ffffff", padding: 5, border: "1px solid var(--rule)", borderRadius: 6 }}>{qr ? <img alt="" src={qr} width={84} height={84} style={{ display: "block", imageRendering: "pixelated" }} /> : null}</div>
      <motion.div initial={{ scale: 1.8, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 0.92, rotate: -9 }} transition={{ duration: 0.45, ease: [0.2, 1.4, 0.4, 1] }} key={st.k} style={{ border: `3px double ${st.c}`, color: st.c, borderRadius: 10, padding: "6px 12px", fontWeight: 800, fontSize: 15, textAlign: "center", mixBlendMode: "multiply" }}>{st.t}</motion.div>
    </div>
  </div>;
}
function Carousel({ qr }: { qr: string }) {
  const [i, setI] = useState(0), [dir, setDir] = useState(1), rm = useReducedMotion();
  const go = (d: number) => { setDir(d); setI((x) => (x + d + STATES.length) % STATES.length); };
  const st = STATES[i];
  return <div style={{ display: "grid", gap: 40, alignItems: "center", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
    <div style={{ display: "grid", placeItems: "center", minHeight: 460, perspective: 1200 }}>
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={st.k} custom={dir} initial={rm ? false : { opacity: 0, rotateY: dir * 38, x: dir * -60 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={rm ? undefined : { opacity: 0, rotateY: dir * -38, x: dir * 60 }} transition={{ duration: 0.45, ease: EASE }} style={{ transformStyle: "preserve-3d" }}><Cert st={st} qr={qr} /></motion.div>
      </AnimatePresence>
    </div>
    <div>
      <p className="mono" style={{ margin: 0 }}>{`الحالة ${["١", "٢", "٣", "٤"][i]} من ٤`}</p>
      <h3 style={{ fontSize: "clamp(30px,5vw,48px)", margin: "10px 0", color: st.c, lineHeight: 1.4 }} className="disp">{st.t}</h3>
      <p aria-live="polite" style={{ fontSize: 18, lineHeight: 2, color: "var(--mut)", maxWidth: "36ch", margin: "0 0 26px" }}>{st.s}</p>
      <div style={{ display: "flex", gap: 12 }}><button type="button" className="arr" aria-label="الحالة السابقة" onClick={() => go(-1)}>→</button><button type="button" className="arr" aria-label="الحالة التالية" onClick={() => go(1)}>←</button></div>
    </div>
  </div>;
}
function Letter() {
  const ref = useRef<HTMLDivElement>(null), on = useInView(ref, { once: true, margin: "0px 0px -20% 0px" }), rm = useReducedMotion();
  const full = LINES.join("\n");
  const [n, setN] = useState(0);
  useEffect(() => { if (!on) return; if (rm) { setN(full.length); return; } let i = 0; const t = setInterval(() => { i += 1; setN(i); if (i >= full.length) clearInterval(t); }, 38); return () => clearInterval(t); }, [on]);
  return <div ref={ref} style={{ background: "#ffffff", border: "1.5px solid var(--ink)", borderRadius: 18, padding: "28px clamp(18px,4vw,40px)", boxShadow: "8px 10px 0 var(--ink)", minHeight: 230 }}>
    <p className="mono" style={{ margin: "0 0 14px" }}>ما يجري عند الفحص، على جهازك</p>
    <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "clamp(17px,2.6vw,22px)", lineHeight: 2.1, minHeight: 170 }} aria-label={full}>{full.slice(0, n)}{n < full.length ? <span style={{ borderInlineStart: "2px solid var(--acc)", marginInlineStart: 2 }} /> : null}</pre>
  </div>;
}
function Name({ big, spot }: { big?: boolean; spot?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [m, setM] = useState({ x: -999, y: -999 });
  const fine = useFine();
  useEffect(() => { if (!spot || !fine) return; const h = (e: PointerEvent) => { const r = ref.current?.getBoundingClientRect(); if (r) setM({ x: e.clientX - r.left, y: e.clientY - r.top }); }; addEventListener("pointermove", h); return () => removeEventListener("pointermove", h); }, [spot, fine]);
  return <div style={{ position: "relative", width: "100%" }}>
    <svg ref={ref} viewBox="3 -787 1608 1094" role="img" aria-label="ختم" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
      <defs><mask id={big ? "kmask" : "kmask2"}><circle cx={m.x * 1608 / (ref.current?.clientWidth || 1608) + 3} cy={m.y * 1094 / (ref.current?.clientHeight || 1094) - 787} r="360" fill="#ffffff" style={{ filter: "blur(24px)" }} /></mask></defs>
      <g className="out" dangerouslySetInnerHTML={{ __html: WM_PATH.replace(/<path /g, '<path pathLength="1" ') }} />
      <motion.g className="fillw" initial={{ opacity: 0 }} animate={{ opacity: spot && fine && m.x > -999 ? 0.2 : 1 }} transition={{ delay: m.x > -999 ? 0 : 2.2, duration: 0.8 }} dangerouslySetInnerHTML={{ __html: WM_PATH }} />
      {spot ? <g className="fillw" mask={`url(#${big ? "kmask" : "kmask2"})`} dangerouslySetInnerHTML={{ __html: WM_PATH }} /> : null}
    </svg>
  </div>;
}
export default function Land() {
  const rm = useReducedMotion();
  const [qr, setQr] = useState(""), [ink, setInk] = useState(!rm);
  useEffect(() => { try { setQr(C.qrDataUrl(location.href.split("#")[0], 4)); } catch {} const t = setTimeout(() => setInk(false), 1300); return () => clearTimeout(t); }, []);
  const [fillIn, setFillIn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setFillIn(true), rm ? 0 : 2400); return () => clearTimeout(t); }, [rm]);
  return (
    <div className="K" dir="rtl" lang="ar">
      <style>{CSS}{"@media(max-width:700px){.K .out{stroke-width:11}}.K .out path{stroke-dasharray:1;stroke-dashoffset:1}.K.go .out path{animation:kdraw 2.4s .6s cubic-bezier(.4,0,.2,1) forwards}@keyframes kdraw{to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.K .out path{stroke-dashoffset:0!important;animation:none!important}}"}</style>
      <AnimatePresence>{ink ? <motion.div key="ink" aria-hidden="true" initial={{ clipPath: "circle(150% at 50% 50%)" }} animate={{ clipPath: "circle(150% at 50% 50%)" }} exit={{ clipPath: "circle(0% at 50% 50%)" }} transition={{ duration: 1, ease: EASE }} style={{ position: "fixed", inset: 0, background: "#0c202e", zIndex: 100, display: "grid", placeItems: "center" }}><motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} style={{ width: 90 }}><svg viewBox="3 -787 1608 1094" style={{ width: "100%" }} fill="#ffffff" dangerouslySetInnerHTML={{ __html: WM_PATH }} /></motion.div></motion.div> : null}</AnimatePresence>
      <header style={{ position: "absolute", insetInline: 0, top: 0, zIndex: 20, display: "flex", alignItems: "center", gap: 16, padding: "16px clamp(16px,3vw,36px)" }}>
        <a href="#" aria-label="ختم" style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--ink)", textDecoration: "none" }}><img src="icon.svg" alt="" width="34" height="34" /></a>
        <span className="mono hide-sm">توقيع · تحقق · إلغاء</span>
        <span style={{ flex: 1 }} />
        <nav aria-label="أقسام الصفحة" style={{ display: "flex", gap: 22, alignItems: "center", fontSize: 14 }}>
          {[["#states", "حالات الوثيقة"], ["#how", "كيف يعمل"], ["#limits", "الحدود"]].map((x) => <a key={x[0]} href={x[0]} className="hide-sm" style={{ color: "var(--mut)", textDecoration: "none" }}>{x[1]}</a>)}
          <a href="#app" style={{ color: "var(--paper)", background: "var(--ink)", padding: "12px 18px", borderRadius: 99, textDecoration: "none", fontWeight: 600, whiteSpace: "nowrap" }}>افتح التطبيق</a>
        </nav>
      </header>
      <section style={{ minHeight: "100svh", display: "grid", alignContent: "center", padding: "90px clamp(16px,4vw,48px) 40px", maxWidth: 1360, margin: "0 auto", position: "relative" }} className={fillIn ? "" : ""}>
        <div className={!ink ? "go" : ""} style={{ display: "contents" }}><HeroName go={!ink} /></div>
        <div style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", alignItems: "end", marginTop: 26 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={!ink ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 1.4, ease: EASE }}>
            <p className="mono" style={{ margin: "0 0 10px" }}>توثيق الشهادات والوثائق</p>
            <p style={{ margin: 0, fontSize: "clamp(18px,2.4vw,24px)", lineHeight: 2, maxWidth: "34ch" }}>وقّع الشهادة برمز QR، وليفحصها أي شخص بكاميرا هاتفه وبدون إنترنت. التوقيع والفحص يجريان داخل المتصفح، بلا خادم.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={!ink ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 1.6, ease: EASE }} style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end" }}>
            <a href="#issue" className="cta pad" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--ox", ((e.clientX - r.left) / r.width) * 100 + "%"); }}><i aria-hidden="true">←</i>أصدر وثيقة موقّعة</a>
            <a href="#app" style={{ color: "var(--ink)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 6 }}>افتح التطبيق</a>
          </motion.div>
        </div>
      </section>
      <section id="states" style={{ background: "#f4fafe", borderBlock: "1.5px solid var(--ink)" }}>
        <div className="sec">
          <p className="mono" style={{ margin: 0 }}>أربع نتائج للفحص</p>
          <h2 className="disp" style={{ fontSize: "clamp(32px,6vw,60px)", margin: "8px 0 40px", lineHeight: 1.4 }}><Pull text="لكل وثيقة حالة واضحة" /></h2>
          <Carousel qr={qr} />
        </div>
      </section>
      <section className="sec">
        <div style={{ display: "grid", gap: 36, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", alignItems: "center" }}>
          <div><p className="mono" style={{ margin: 0 }}>الفحص</p><h2 className="disp" style={{ fontSize: "clamp(30px,5vw,52px)", margin: "8px 0 16px", lineHeight: 1.4 }}><Pull text="الفحص يكتب نفسه أمامك" /></h2><Rev><p style={{ color: "var(--mut)", fontSize: 18, lineHeight: 2.1, margin: 0, maxWidth: "36ch" }}>لا اتصال بخادم ولا انتظار رد من أحد. الجهاز يقرأ التوقيع ويطابقه مع السجل ثم يعرض النتيجة.</p></Rev></div>
          <Letter />
        </div>
      </section>
      <section id="how" style={{ borderTop: "1.5px solid var(--ink)" }}>
        <div className="sec">
          <h2 className="disp" style={{ fontSize: "clamp(30px,5vw,52px)", margin: "0 0 34px" }}><Pull text="ثلاث خطوات" /></h2>
          <div style={{ display: "grid", gap: 0, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))", borderTop: "1.5px solid var(--ink)" }}>{STEPS.map((s, i) => <Rev key={i} delay={i * 0.1}><div style={{ padding: "26px 22px 30px", borderBottom: "1.5px solid var(--ink)", borderInlineStart: i ? "1.5px solid var(--ink)" : "none", height: "100%" }}><span className="disp" style={{ fontSize: 72, color: "var(--acc)", lineHeight: 1 }}>{["١", "٢", "٣"][i]}</span><h3 style={{ margin: "12px 0 8px", fontSize: 22 }}>{s[0]}</h3><p style={{ margin: 0, color: "var(--mut)", lineHeight: 1.95 }}>{s[1]}</p></div></Rev>)}</div>
        </div>
      </section>
      <section id="limits" style={{ background: "var(--ink)", color: "var(--paper)" }}>
        <div className="sec" style={{ maxWidth: 900 }}>
          <h2 className="disp" style={{ fontSize: "clamp(30px,5vw,52px)", margin: "0 0 6px" }}><Pull text="حدود صريحة" /></h2>
          <p style={{ opacity: 0.7, margin: "0 0 26px" }}>نقولها قبل أن تسأل.</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>{LIMITS.map((x, i) => <li key={i} style={{ padding: "18px 0", borderTop: "1px solid rgba(255,255,255,.25)", fontSize: 18, lineHeight: 2, display: "flex", gap: 18 }}><span className="mono" style={{ color: "#9aceeb", flex: "none" }}>0{i + 1}</span><span>{x}</span></li>)}</ul>
        </div>
      </section>
      <section style={{ padding: "100px clamp(16px,4vw,48px) 30px", maxWidth: 1360, margin: "0 auto", textAlign: "center" }}>
        <Rev><div style={{ width: "min(80vw,640px)", margin: "0 auto 28px" }}><svg viewBox="3 -787 1608 1094" style={{ width: "100%", display: "block" }} className="K-end" dangerouslySetInnerHTML={{ __html: WM_PATH.replace(/<path /g, '<path fill="#0c202e" ') }} /></div><a href="#issue" className="cta pad"><i aria-hidden="true">←</i>أصدر وثيقة موقّعة</a></Rev>
      </section>
      <footer style={{ borderTop: "1.5px solid var(--ink)", margin: "70px 0 0", padding: "24px 20px 40px", fontSize: 13, lineHeight: 1.95, color: "var(--mut)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
          <p style={{ margin: 0 }}>ختم نموذج أولي مفتوح المصدر. لا خادم ولا تتبع.</p>
          <p style={{ margin: "6px 0 0" }}>أسلوب الصفحة مستلهم من فكرة الغلاف التحريري بالاسم المفرّغ وبطاقات الدوّار، بكود أصلي. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، motion (MIT).</p>
        </div>
      </footer>
    </div>
  );
}
function HeroName({ go }: { go: boolean }) {
  return <div className={go ? "go" : ""} style={{ width: "min(100%, 62vh * 1.47)", maxWidth: 860, margin: "0 auto", position: "relative" }}><Name big spot /></div>;
}
