import { Lifecycle } from "./fx";
import { WM } from "./wm";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowUpRight, Bell, Check, FileCheck2, FilePlus2, Moon, ScanLine, ScrollText, Settings, ShieldAlert, ShieldCheck, ShieldQuestion, Sun, X, Copy, Download, ImageUp, Camera, Lock, Share2, Upload, type LucideIcon } from "./icons";
import { STYLE, FONT_CSS, E_OUT, E_INOUT, viewV, cardV, fileV, Card, CardTitle, Chip, Seg, Magnetic, CountUp, ViewHead } from "./kit";
import * as C from "./core";
import Land from "./Land";
import { exportBackup, importBackup, downloadQr, downloadCard, waUrl } from "./extras";

type View = "verify" | "issue" | "registry" | "settings";
const NAV: { id: View; label: string; icon: LucideIcon; hash: string }[] = [
  { id: "verify", label: "تحقق", icon: ScanLine, hash: "#app" },
  { id: "issue", label: "إصدار", icon: FilePlus2, hash: "#issue" },
  { id: "registry", label: "السجل", icon: ScrollText, hash: "#registry" },
  { id: "settings", label: "الإعدادات", icon: Settings, hash: "#settings" },
];
const ACCENTS = [["#1f6a99", "أخضر"], ["#1c5277", "أزرق"], ["#2e7aa9", "ذهبي"], ["#1d5b83", "بنفسجي"]];

function seal(n = 28, ro = 14.2, ri = 12.6) { const p: string[] = []; for (let i = 0; i < n; i++) { const r = i % 2 ? ri : ro, a = (Math.PI * 2 * i) / n - Math.PI / 2; p.push(`${(16 + r * Math.cos(a)).toFixed(2)},${(16 + r * Math.sin(a)).toFixed(2)}`); } return "M" + p.join("L") + "z"; }
const SEAL = seal();
function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={SEAL} />
      <circle cx="16" cy="16" r="8.4" opacity=".6" strokeWidth={1.2} />
      <path d="M11.4 16.6l3.4 3.4 6-7c1-1.2 2-1.9 3.6-2.3" strokeWidth={2.4} />
    </svg>
  );
}
const Wordmark = WM;
const scrollTop = () => window.scrollTo(0, 0);
const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});

/* ---------------- shell ---------------- */
function Sidebar({ view, go, stats }: { view: View; go: (v: View) => void; stats: any }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const last = useRef<number | null>(null);
  useEffect(() => {
    const el = refs.current[view], rail = scope.current; if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (last.current === null || reduce) run(rail, { y, opacity: 1 }, { duration: 0 }); else run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    last.current = y;
  }, [view, reduce, run, scope]);
  return (
    <motion.aside aria-label="التنقل" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: E_OUT }} className="fy-scroll sticky top-5 hidden h-[calc(100vh-40px)] w-[236px] flex-none flex-col overflow-y-auto rounded-[26px] bg-muted pb-[18px] pt-[22px] lg:flex xl:w-[260px]">
      <div className="flex items-center gap-3 px-[26px]"><Logo className="h-11 w-11 text-[var(--fy-mark)]" /><Wordmark size={34} /></div>
      <div className="relative mt-8">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute right-0 top-0 z-[1] h-10 w-[5px] rounded-l-md bg-[var(--fy-700)] opacity-0" />
        <p className="px-7 pb-3 text-xs font-medium text-[var(--fy-faint)]">القائمة</p>
        <ul>
          {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
            <li key={n.id}><button ref={(e) => { refs.current[n.id] = e; }} type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex w-full items-center gap-3.5 px-7 py-2.5 text-start text-base transition-colors duration-200 ${on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className={`h-[22px] w-[22px] flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.7} />{n.label}
            </button></li>); })}
        </ul>
      </div>
      <div className="fy-swirl mx-[18px] mt-auto rounded-[20px] px-4 pb-4 pt-[18px]">
        <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#ffffff] text-[#0b1d2a]"><Lock className="h-[14px] w-[14px]" strokeWidth={2} /></span>
        <p className="mt-3 text-[19px] leading-[1.5]">كل شيء يُفحص داخل جهازك</p>
        <p className="mt-1.5 text-xs leading-[1.8] text-[#aed9f1]">بدون خادم وبدون حساب. فحوصات هذا الجهاز: {stats.total || 0}</p>
      </div>
    </motion.aside>
  );
}
function TabBar({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <nav aria-label="التنقل" className="fixed inset-x-4 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[460px] rounded-full border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-[0_0_0_1px_var(--border),0_10px_30px_-4px_rgb(0_0_0/.45)] lg:hidden opacity-100">
      <ul className="grid grid-cols-4 gap-1">
        {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
          <li key={n.id}><button type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[12px] font-semibold leading-none transition-colors ${on ? "fy-dockon" : "text-muted-foreground"}`}>
            {on ? <motion.span layoutId="tab-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <Icon className="relative h-[20px] w-[20px]" strokeWidth={1.8} /><span className="relative">{n.label}</span>
          </button></li>); })}
      </ul>
    </nav>
  );
}

/* ---------------- verify ---------------- */
function StatCard({ title, value, note, hero, icon: Icon }: { title: string; value: number; note: string; hero?: boolean; icon: LucideIcon }) {
  return (
    <motion.article variants={cardV} whileHover={{ y: -2, transition: { duration: 0.2, ease: E_OUT } }} className={`relative min-w-0 rounded-[20px] p-[18px] sm:p-5 ${hero ? "fy-hero" : "bg-card shadow-[var(--fy-shadow)]"}`}>
      <div className="flex items-start justify-between gap-2"><h2 className="text-[15px] font-medium leading-[1.6]">{title}</h2>
        <span className={`grid h-9 w-9 flex-none place-items-center rounded-full ${hero ? "bg-[#ffffff] text-[var(--fy-950)]" : "fy-ghost"}`}><Icon className="h-[17px] w-[17px]" strokeWidth={1.9} /></span></div>
      <p className="mt-3 text-[42px] font-bold leading-none tracking-[-0.03em]"><CountUp value={value} /></p>
      <p className={`mt-3 text-[13px] leading-[1.7] ${hero ? "text-[#bde2f6]" : "text-[var(--fy-text)]"}`}>{note}</p>
    </motion.article>
  );
}
const VERDICT = {
  valid: { icon: ShieldCheck, title: "موثّقة: الوثيقة أصلية", sub: "التوقيع سليم، الجهة مسجّلة، والوثيقة غير ملغاة", cls: "text-[var(--fy-mark)] bg-[var(--fy-soft)]" },
  tampered: { icon: ShieldAlert, title: "تحذير: تم التلاعب بالوثيقة", sub: "لا تعتمد عليها", cls: "text-[var(--fy-rose)] bg-[var(--fy-rose-bg)]" },
  revoked: { icon: ShieldAlert, title: "الوثيقة ملغاة", sub: "الجهة ألغت هذه الوثيقة", cls: "text-[var(--fy-rose)] bg-[var(--fy-rose-bg)]" },
  unknown: { icon: ShieldQuestion, title: "جهة إصدار غير معروفة", sub: "لا يمكن الحكم على الأصالة", cls: "text-[var(--fy-amber)] bg-[var(--fy-amber-bg)]" },
} as const;
const LAB: any = { valid: "موثّقة", tampered: "متلاعب بها", revoked: "ملغاة", unknown: "غير معروفة" };

function Fact({ k, v }: { k: string; v: string }) { return <div className="flex justify-between gap-4 border-b border-[var(--border)] py-3 last:border-0"><dt className="flex-none text-sm text-[var(--fy-faint)]">{k}</dt><dd className="min-w-0 break-words text-end font-semibold">{v}</dd></div>; }

const BASEP = "*{box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important}button:not(.keep),[role=status],.noprint,nav,header,footer,aside,.fy-dock,.fy-top,.fy-ghost,.fy-primary{display:none!important}html,body,.fy-root{background:#ffffff!important}.fy-root,.fy-root *{background:#fff!important;color:#000!important;border-color:#777!important}img{background:#fff!important}";
function ResultCard({ p, onDone }: { p: C.Parsed; onDone: () => void }) {
  const [r, setR] = useState<C.Result | null>(null), [copied, setCopied] = useState(false);
  useEffect(() => { let on = true; setR(null); C.verifyLink(p).then((o) => { if (!on) return; setTimeout(() => { if (!on) return; setR(o); C.addHist(p, o.state); onDone(); }, 400); }); return () => { on = false; }; }, [p.raw]);
  if (!r) return <Card className="grid place-items-center py-16"><span className="h-10 w-10 animate-spin rounded-full border-[3px] border-[var(--border)] border-t-[var(--fy-700)]" role="status" aria-label="جارٍ التحقق" /></Card>;
  const V = VERDICT[r.state], a = r.arr, claimed = r.state === "valid" || r.state === "revoked", pre = claimed ? "" : "(غير موثّق) ", Icon = V.icon;
  return (
    <Card>
      <div className="flex flex-col items-center px-2 pb-2 pt-2 text-center">
        <motion.span initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", bounce: 0.35, duration: 0.7 }} className={`grid h-24 w-24 place-items-center rounded-full ${V.cls}`}><Icon className="h-12 w-12" strokeWidth={1.6} /></motion.span>
        <h2 id="verdict" className="mt-4 font-display text-[28px] font-bold leading-[1.5]">{V.title}</h2>
        <p className="text-muted-foreground">{r.detail || V.sub}</p>
              </div>
      <dl className="mt-4">
        <Fact k="صاحب الوثيقة" v={pre + a[3]} /><Fact k="العنوان / المؤهل" v={pre + a[4]} /><Fact k="نوع الوثيقة" v={pre + a[2]} /><Fact k="تاريخ الوثيقة" v={a[5]} /><Fact k="الرقم المرجعي" v={a[6]} />
        <Fact k="الجهة المُصدِرة" v={r.issuer ? `${r.issuer.name} (${a[1]})` : `${a[1]} (غير مسجّلة)`} />
      </dl>
      <p dir="ltr" className="mt-3 break-all text-start text-[11.5px] text-[var(--fy-faint)]">issued {a[7]}{r.issuer ? ` · key ${r.issuer.fingerprint}` : ""}{r.reg?.updated ? ` · registry ${r.reg.updated}` : ""}{r.rev?.updated ? ` · revocations ${r.rev.updated}` : ""}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {r.state === "valid" ? <button id="tamper" type="button" onClick={() => { const b = a.slice(), n = b[3]; b[3] = n.slice(0, -1) + (n.slice(-1) === "ا" ? "ب" : "ا"); location.hash = C.linkHash(b, p.sig); }} className="fy-ghost fy-focus h-12 rounded-full px-5 font-medium">جرّب التلاعب: غيّر حرفاً</button> : null}
        <button type="button" onClick={() => { copy(C.baseUrl() + "#" + p.raw); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full px-5 font-medium"><Copy className="h-4 w-4" />{copied ? "تم النسخ" : "نسخ رابط التحقق"}</button>
        <button id="report" type="button" onClick={() => { const L = ["تقرير تحقق من وثيقة (ختم)", "نتيجة الفحص: " + V.title + (r.detail ? " - " + r.detail : ""), "صاحب الوثيقة: " + pre + a[3], "العنوان / المؤهل: " + pre + a[4], "نوع الوثيقة: " + pre + a[2], "تاريخ الوثيقة: " + a[5], "الرقم المرجعي: " + a[6], "الجهة المُصدِرة: " + (r.issuer ? `${r.issuer.name} (${a[1]})` : `${a[1]} (غير مسجّلة)`), "تاريخ الإصدار: " + a[7], r.issuer ? "بصمة مفتاح الجهة: " + r.issuer.fingerprint : "", "وقت الفحص على هذا الجهاز: " + new Date().toLocaleString("ar-LY"), "", "فُحص التوقيع على الجهاز نفسه دون اتصال. هذا التقرير ليس وثيقة رسمية، والمشروع نموذج أولي غير مسجّل ولا يثبت صحة المحتوى خارج التوقيع."].filter((x, i) => x || i === 10); const u = URL.createObjectURL(new Blob(["\ufeff" + L.join("\n")], { type: "text/plain;charset=utf-8" })), el = document.createElement("a"); el.href = u; el.download = "khatm-report-" + a[6] + ".txt"; el.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }} className="fy-ghost fy-focus h-12 rounded-full px-5 font-medium">تنزيل تقرير الفحص</button>
        <a href="#app" className="fy-primary fy-focus flex h-12 items-center justify-center rounded-full px-5 font-medium">فحص وثيقة أخرى</a>
      </div>
    </Card>
  );
}

function FirstRun({ k, title, steps }: { k: string; title: string; steps: string[] }) {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(k) !== "1"; } catch { return true; } });
  if (!on) return null;
  return <section id="firstrun" aria-label="البداية السريعة" className="noprint mb-4 rounded-3xl border border-[var(--border)] bg-muted p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2><button id="fr-close" type="button" onClick={() => { try { localStorage.setItem(k, "1"); } catch {} setOn(false); }} className="h-11 flex-none rounded-full px-4 text-sm font-medium underline">فهمت، أخفِ</button></div><ol className="mt-3 grid gap-2.5 text-sm leading-[1.9]">{steps.map((t, i) => <li key={i} className="flex gap-3"><b className="grid h-7 w-7 flex-none place-items-center rounded-full bg-card">{i + 1}</b><span>{t}</span></li>)}</ol></section>;
}
function VerifyView({ parsed, stats, refresh, issuers, revoked }: { parsed: C.Parsed | null; stats: any; refresh: () => void; issuers: number; revoked: number }) {
  const [paste, setPaste] = useState(""), [err, setErr] = useState(""), [cam, setCam] = useState(false);
  const vid = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), run = useRef(false);
  const go = (t: string) => { const i = t.indexOf("#v="), h = i >= 0 ? t.slice(i + 1) : t.replace(/^#/, ""); if (!C.parseLink(h)) { setErr("الرمز أو الرابط غير صالح أو تالف."); return false; } setErr(""); stop(); location.hash = h; return true; };
  const stop = () => { run.current = false; stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false); };
  useEffect(() => () => stop(), []);
  const start = async () => {
    setErr(""); if (!navigator.mediaDevices?.getUserMedia) return setErr("الكاميرا غير متاحة هنا. استخدم «مسح من صورة» أو الصق الرابط.");
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); stream.current = s; setCam(true); run.current = true;
      setTimeout(() => { const v = vid.current!; v.srcObject = s; v.play(); const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true })!;
        const tick = () => { if (!run.current) return; if (v.readyState === v.HAVE_ENOUGH_DATA) { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height), r = C.jsQR(d.data, d.width, d.height); if (r?.data && go(r.data)) return; } requestAnimationFrame(tick); }; tick(); }, 50);
    } catch { setErr("لم نتمكن من فتح الكاميرا. اسمح بالوصول أو استخدم «مسح من صورة»."); }
  };
  const hist = C.getHist();
  return (
    <motion.div key="verify" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-verify" title={parsed ? "نتيجة الفحص" : "هل هذه الوثيقة أصلية؟"} sub="امسح رمز QR أو الصق الرابط. الفحص يتم داخل جهازك، بدون خادم، ويعمل بدون إنترنت بعد أول تحميل." />
      {parsed ? <ResultCard p={parsed} onDone={refresh} /> : (
        <div className="grid gap-3 sm:gap-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard hero title="فحوصات على هذا الجهاز" value={stats.total || 0} note="يُحفظ العدّاد في متصفحك فقط" icon={ScanLine} />
            <StatCard title="وثائق موثّقة" value={stats.valid || 0} note="فُحصت وكانت أصلية" icon={FileCheck2} />
            <StatCard title="جهات في السجل" value={issuers} note="المسجّلة في المستودع وعلى هذا الجهاز" icon={ScrollText} />
            <StatCard title="وثائق ملغاة" value={revoked} note="في قائمة الإلغاء" icon={ShieldAlert} />
          </div>
          <Card>
            <CardTitle>افتح وثيقة</CardTitle>
            <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); go(paste.trim()); }}>
              <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} inputMode="url" placeholder="https://…#v=…" className="fy-focus h-12 min-w-0 flex-1 rounded-full bg-muted px-5 text-start" />
              <Magnetic onClick={() => go(paste.trim())} className="fy-primary">تحقق</Magnetic>
            </form>
            <div className="mt-3 flex flex-wrap gap-3">
              <Chip onClick={start} icon={Camera}>مسح بالكاميرا</Chip>
              <label className="fy-chip fy-focus inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium"><ImageUp className="h-[15px] w-[15px]" strokeWidth={2} />مسح من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const t = await C.decodeImage(f); e.target.value = ""; if (!t) setErr("لم نجد رمز QR في الصورة. جرّب صورة أوضح."); else go(t); }} /></label>
            </div>
            {cam ? <div className="relative mt-4 overflow-hidden rounded-[18px] bg-black"><video ref={vid} playsInline muted className="aspect-[4/3] w-full object-cover" /><button type="button" onClick={stop} aria-label="إغلاق الكاميرا" className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white"><X className="h-4 w-4" /></button></div> : null}
            {err ? <p role="alert" id="home-err" className="mt-3 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
          </Card>
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            <Card>
              <CardTitle>كيف تبدأ</CardTitle>
              <ol className="mt-3 grid gap-2 text-[15px] leading-[1.9] text-muted-foreground"><li>١. من «إصدار» أنشئ مفتاح جهتك ووقّع وثيقة.</li><li>٢. شارك رابطها أو رمز QR مع صاحبها.</li><li>٣. أي شخص يلصق الرابط أو يمسح الرمز هنا فيعرف إن كانت الوثيقة أصلية أم عُدّلت أم أُلغيت.</li></ol>
              <p className="mt-3 text-[13px] leading-[1.8] text-[var(--fy-faint)]">لا توجد وثائق جاهزة للتجربة عمداً، فكل ما تراه هنا من صنعك.</p>
            </Card>
            <Card>
              <CardTitle>آخر ما فحصتَه</CardTitle>
              {hist.length ? <ul className="mt-3 grid gap-2">{hist.map((h) => <li key={h.k}><a href={"#" + h.k} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3 hover:bg-[var(--fy-soft)]"><span className="truncate font-medium">{h.n}</span><small className="flex-none text-[var(--fy-faint)]">{LAB[h.s]} · {h.t}</small></a></li>)}</ul> : <p className="mt-3 text-muted-foreground">لا يوجد شيء بعد. افتح مثالاً لترى كيف يعمل.</p>}
            </Card>
          </div>
          <Lifecycle title="كيف يعمل؟" color="#5aa9d6" steps={[["مفتاح الجهة","الجهة تنشئ مفتاح توقيع في متصفحها (ECDSA P-256). المفتاح الخاص لا يغادر جهازها."],["توقيع الوثيقة","تُوقَّع بيانات الوثيقة، ويحمل الرمز البيانات والتوقيع معاً."],["الفحص","عند الفحص نتأكد: التوقيع يطابق البيانات، الجهة مسجّلة في السجل، والوثيقة غير ملغاة."]]} />
        </div>
      )}
    </motion.div>
  );
}

/* ---------------- issue ---------------- */
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-medium text-muted-foreground">{label}<div className="mt-1.5 text-foreground">{children}</div></label>; }
const inp = "fy-focus h-12 w-full min-w-0 rounded-2xl bg-muted px-4 text-start";
function IssueView() {
  const [key, setKey] = useState<C.Key | null>(null), [kid, setKid] = useState(""), [kname, setKname] = useState(""), [err, setErr] = useState(""), [warn, setWarn] = useState("");
  const [mode, setMode] = useState<"one" | "batch" | "revoke">("one");
  const [f, setF] = useState({ type: "شهادة جامعية", name: "", title: "", date: C.today(), serial: "" }), [out, setOut] = useState<{ link: string; qr: string; a: string[] } | null>(null), [derr, setDerr] = useState("");
  const [bt, setBt] = useState(""), [bout, setBout] = useState<{ a: string[]; link: string; qr: string }[]>([]), [rs, setRs] = useState(""), [rr, setRr] = useState(""), [rout, setRout] = useState(""), [cp, setCp] = useState("");
  const setK = async (k: C.Key) => { setKey(k); setErr(""); setWarn(""); try { const reg = await C.loadRegistry(); const x = reg?.issuers?.find((i: any) => i.id === k.issuer); if (!x) { C.addLocalIssuer(k); setWarn("أُضيفت هذه الجهة إلى سجل جهازك فقط، فتتحقق وثائقها هنا. ولكي يتحقق منها الآخرون يجب أن تُسجَّل في ملف issuers.json عبر الجهة المشرفة على السجل."); } else if (x.fingerprint !== k.fp) setWarn("تحذير: بصمة المفتاح لا تطابق المسجّلة لهذا المعرّف، فستفشل الوثائق في التحقق."); } catch {} };
  const save = (name: string, text: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
  const sign = async (a: string[]) => { const sig = await C.signArr(key!, a); const h = C.linkHash(a, sig), link = C.baseUrl() + "#" + h; return { a, link, qr: C.qrDataUrl(link, 5) }; };
  return (
    <motion.div key="issue" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-issue" title="إصدار وثائق موقّعة" sub="للجهات المُصدِرة: أنشئ مفتاحاً، ثم وقّع وثيقة أو دفعة. المفتاح الخاص يبقى على جهازك." />
      <div className="grid gap-3 sm:gap-4">
        <Card>
          <CardTitle>مفتاح الجهة</CardTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="معرّف الجهة (إنجليزي)"><input id="k-id" dir="ltr" maxLength={30} value={kid} onChange={(e) => setKid(e.target.value)} placeholder="my-university" className={inp} /></Field>
            <Field label="اسم الجهة"><input id="k-name" maxLength={60} value={kname} onChange={(e) => setKname(e.target.value)} placeholder="جامعة المثال" className={inp} /></Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Magnetic className="fy-primary" onClick={async () => { const id = kid.trim().toLowerCase(), nm = kname.trim(); if (!/^[a-z0-9][a-z0-9-]{1,29}$/.test(id)) return setErr("المعرّف: حروف إنجليزية صغيرة وأرقام وشرطة، من 2 إلى 30 حرفاً."); if (nm.length < 2) return setErr("اكتب اسم الجهة."); setK(await C.genKey(id, nm)); }}>إنشاء مفتاح جديد</Magnetic>
            <label className="fy-ghost fy-focus inline-flex h-12 cursor-pointer items-center rounded-full px-6 font-medium">تحميل ملف مفتاح<input type="file" accept="application/json,.json" hidden onChange={async (e) => { const fl = e.target.files?.[0]; if (!fl) return; try { setK(await C.keyFromObj(JSON.parse(await fl.text()))); } catch { setErr("ملف المفتاح غير صالح."); } }} /></label>
          </div>
          {err ? <p role="alert" className="mt-3 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
          {key ? <div className="mt-4"><Fact k="الجهة" v={`${key.name} (${key.issuer})`} /><div className="flex justify-between gap-4 py-3"><dt className="text-sm text-[var(--fy-faint)]">بصمة المفتاح</dt><dd dir="ltr" className="break-all text-end font-mono text-sm">{key.fp}</dd></div>
            {warn ? <p className="mb-3 rounded-2xl bg-[var(--fy-amber-bg)] px-4 py-2.5 text-sm text-[var(--fy-amber)]">{warn}</p> : null}
            <div className="flex flex-wrap gap-3"><Chip icon={Download} onClick={() => save(key.issuer + "-private-key.json", JSON.stringify({ issuer: key.issuer, name: key.name, jwk: key.jwk }, null, 1))}>حفظ المفتاح الخاص</Chip><Chip icon={Copy} onClick={() => { copy(JSON.stringify({ id: key.issuer, name: key.name, fingerprint: key.fp, jwk: C.pubOf(key.jwk) }, null, 1)); setCp("تم النسخ"); setTimeout(() => setCp(""), 1500); }}>{cp || "نسخ سطر السجل"}</Chip></div></div> : null}
        </Card>
        {key ? (
          <>
            <Seg id="imode" label="الوضع" value={mode} onChange={setMode} options={[{ id: "one", label: "وثيقة واحدة" }, { id: "batch", label: "دفعة" }, { id: "revoke", label: "إلغاء" }]} />
            {mode === "one" ? (
              <Card><form onSubmit={async (e) => { e.preventDefault(); setDerr(""); const a = ["1".length ? 1 : 1, key.issuer, f.type, f.name.trim(), f.title.trim(), f.date, f.serial.trim(), C.today()] as any; if (!a[3] || !a[4] || !a[5] || !a[6]) return setDerr("أكمل كل الحقول المطلوبة."); setOut(await sign(a)); }} className="grid gap-3" id="docform">
                <Field label="نوع الوثيقة"><select id="d-type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className={inp}>{["شهادة جامعية", "شهادة تدريب", "خطاب عمل", "تقرير طبي", "إيصال", "عقد", "أخرى"].map((x) => <option key={x}>{x}</option>)}</select></Field>
                <Field label="اسم صاحب الوثيقة *"><input id="d-name" maxLength={60} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inp} /></Field>
                <Field label="العنوان / المؤهل *"><input id="d-title" maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="بكالوريوس علوم الحاسوب" className={inp} /></Field>
                <div className="grid gap-3 sm:grid-cols-2"><Field label="تاريخ الوثيقة *"><input id="d-date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} className={inp} /></Field><Field label="الرقم المرجعي *"><input id="d-serial" dir="ltr" maxLength={24} value={f.serial} onChange={(e) => setF({ ...f, serial: e.target.value })} placeholder="EX-0001" className={inp} /></Field></div>
                {derr ? <p role="alert" className="rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{derr}</p> : null}
                <button type="submit" className="fy-primary fy-focus h-12 rounded-full font-medium">توقيع وإنشاء الوثيقة</button></form></Card>
            ) : null}
            {mode === "one" && !out ? <section id="preview" aria-label="معاينة الوثيقة" className="kpv">
              <style>{`.kpv{border:1.5px solid rgb(90,169,214);border-radius:24px;padding:6px;background:#ffffff}
.kpv>div{border:1px solid rgba(90,169,214,.55);border-radius:19px;padding:16px 18px 8px}
.kpv small{display:block;font-size:12px;opacity:.72;margin-bottom:6px}
.kpv h3{font-size:15px;font-weight:700;margin:0 0 8px}
.kpv .r{display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:center;padding:9px 0;border-top:1px solid rgba(90,169,214,.3);min-height:40px}
.kpv .k{font-size:12.5px;opacity:.72}.kpv .v{font-size:15.5px;font-weight:600;overflow-wrap:anywhere}
.kpv .g{display:block;height:10px;border-radius:8px;background:rgba(90,169,214,.22);width:55%}`}</style>
              <div><small>معاينة الوثيقة قبل التوقيع. تتحدث أثناء الكتابة ولا تُحفظ.</small><h3>{key.name}</h3>
                <div className="r"><span className="k">نوع الوثيقة</span>{f.type.trim() ? <span className="v">{f.type}</span> : <span className="g" aria-hidden="true" />}</div>
                <div className="r"><span className="k">صاحب الوثيقة</span>{f.name.trim() ? <span className="v">{f.name}</span> : <span className="g" aria-hidden="true" />}</div>
                <div className="r"><span className="k">العنوان / المؤهل</span>{f.title.trim() ? <span className="v">{f.title}</span> : <span className="g" aria-hidden="true" />}</div>
                <div className="r"><span className="k">التاريخ</span>{f.date.trim() ? <span className="v">{f.date}</span> : <span className="g" aria-hidden="true" />}</div>
                <div className="r"><span className="k">الرقم المرجعي</span>{f.serial.trim() ? <span className="v">{f.serial}</span> : <span className="g" aria-hidden="true" />}</div>
              </div>
            </section> : null}
            {mode === "one" && out ? <Cert o={out} keyName={key.name} /> : null}
            {mode === "batch" ? (
              <Card><CardTitle>إصدار دفعة وثائق</CardTitle><p className="mt-2 text-muted-foreground leading-[1.9]">سطر لكل وثيقة: الاسم، العنوان، الرقم المرجعي (فاصلة أو Tab). حتى 60 وثيقة. النوع والتاريخ من نموذج الوثيقة الواحدة.</p>
                <textarea id="b-text" value={bt} onChange={(e) => setBt(e.target.value)} rows={5} className="fy-focus mt-3 w-full rounded-2xl bg-muted p-4" />
                <label className="fy-ghost fy-focus mt-3 inline-flex h-11 cursor-pointer items-center rounded-full px-5 font-medium">استيراد من ملف CSV أو نص<input id="b-file" type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={async (e) => { const fl = e.target.files?.[0]; e.target.value = ""; if (!fl) return; if (fl.size > 200000) return setDerr("الملف كبير. الحد 200 كيلوبايت."); setBt((await fl.text()).replace(/^\uFEFF/, "")); setDerr(""); }} /></label>
                <button id="b-go" type="button" className="fy-primary fy-focus mt-3 h-12 w-full rounded-full font-medium" onClick={async () => { const rows = bt.split(/\n/).map((l) => l.split(/[,\t،]/).map((s) => s.trim())).filter((r) => r.length >= 3 && r[0] && r[1] && r[2]).slice(0, 60); if (!rows.length) return setDerr("اكتب سطراً واحداً على الأقل: الاسم، العنوان، الرقم المرجعي."); const seen = new Set<string>(); for (const r of rows) { if (seen.has(r[2])) return setDerr("الرقم المرجعي مكرر: " + r[2]); seen.add(r[2]); } setDerr(""); setBout(await Promise.all(rows.map((r) => sign([1, key.issuer, f.type, r[0], r[1], f.date, r[2], C.today()] as any)))); }}>توقيع الدفعة</button>
                {derr ? <p className="mt-3 text-sm text-[var(--fy-rose)]">{derr}</p> : null}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{bout.map((b) => <div key={b.a[6]} className="mini rounded-2xl bg-muted p-3 text-center"><img src={b.qr} alt="QR" className="mx-auto w-full max-w-[120px] rounded-lg bg-white p-1" /><p className="mt-2 truncate text-sm font-semibold">{b.a[3]}</p><p dir="ltr" className="text-xs text-[var(--fy-faint)]">{b.a[6]}</p></div>)}</div>
                {bout.length ? <button id="b-csv" type="button" onClick={() => { const q = (v: string) => '"' + v.replace(/"/g, '""') + '"'; const t = "\uFEFFالاسم,العنوان,الرقم المرجعي,رابط التحقق\n" + bout.map((x) => [x.a[3], x.a[4], x.a[6], x.link].map(q).join(",")).join("\n"); const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([t], { type: "text/csv;charset=utf-8" })); l.download = "khatm-batch-" + C.today() + ".csv"; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 500); }} className="fy-ghost fy-focus mt-3 h-11 w-full rounded-full font-medium">حفظ الروابط كملف CSV لتوزيعها</button> : null}
                {bout.length ? <button type="button" onClick={() => window.print()} className="fy-ghost fy-focus mt-3 h-11 w-full rounded-full font-medium">طباعة / حفظ PDF</button> : null}</Card>
            ) : null}
            {mode === "revoke" ? (
              <Card><CardTitle>إلغاء وثيقة</CardTitle><p className="mt-2 text-muted-foreground leading-[1.9]">الإلغاء يتم بإضافة سطر إلى revoked.json في المستودع. هذه الأداة تولّد السطر فقط.</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2"><Field label="الرقم المرجعي"><input id="r-serial" dir="ltr" value={rs} onChange={(e) => setRs(e.target.value)} placeholder="EX-0002" className={inp} /></Field><Field label="السبب (اختياري)"><input value={rr} onChange={(e) => setRr(e.target.value)} className={inp} /></Field></div>
                <button id="r-go" type="button" onClick={() => setRout(JSON.stringify({ issuer: key.issuer, serial: rs.trim(), reason: rr.trim() }))} className="fy-primary fy-focus mt-3 h-12 w-full rounded-full font-medium">توليد سطر الإلغاء</button>
                {rout ? <pre id="r-out" dir="ltr" className="mt-3 overflow-x-auto rounded-2xl bg-muted p-4 text-start text-xs">{rout}</pre> : null}</Card>
            ) : null}
          </>
        ) : null}
      </div>
    </motion.div>
  );
}
function Cert({ o, keyName }: { o: { link: string; qr: string; a: string[] }; keyName: string }) {
  const [c, setC] = useState(false);
  return (
    <Card className="print:shadow-none">
      <div id="cert" className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#ffffff] via-[#e4f3fc] to-[#bae0f5] p-6 text-center text-[#0e2536] shadow-[var(--fy-shadow)]">
        <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#327fad]/50" />
        <Logo className="mx-auto h-14 w-14 text-[#3986b4]" />
        <p className="mt-2 font-display text-[22px] font-bold">{keyName}</p>
        <p className="text-sm text-[#1e6592]">{o.a[2]}</p>
        <p id="c-name" className="mt-3 text-[30px] font-bold leading-[1.5]" style={{ fontFamily: "Aref, Plex, serif" }}>{o.a[3]}</p>
        <p className="text-[19px] font-medium">{o.a[4]}</p>
        <p id="c-sm" className="mt-1 text-sm text-[#1c4e71]">التاريخ {o.a[5]} · الرقم {o.a[6]}</p>
        <div id="qr" className="mx-auto mt-4 w-fit rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(25,70,101,.25)]"><img src={o.qr} alt="رمز QR للتحقق" className="h-[190px] w-[190px]" /></div>
        <p className="mt-2 text-xs text-[#1e6592]">امسح الرمز للتحقق من الأصالة</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => { copy(o.link); setC(true); setTimeout(() => setC(false), 1500); }} className="fy-primary fy-focus h-12 rounded-full font-medium">{c ? "تم النسخ" : "نسخ رابط التحقق"}</button>
        <a href={"#" + o.link.split("#")[1]} className="fy-ghost fy-focus flex h-12 items-center justify-center rounded-full font-medium">فتح صفحة التحقق</a>
        <button type="button" onClick={() => window.print()} className="fy-ghost fy-focus h-12 rounded-full font-medium">طباعة / حفظ PDF</button>
        <button type="button" onClick={() => { if (!downloadQr(o.link, "khatm-qr.png")) alert("الرابط أطول من أن يحمله رمز QR."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-5 w-5" />حفظ رمز QR كصورة</button>
        <button id="card" type="button" onClick={async () => { if (!(await downloadCard(o.link, "khatm-card.png", keyName + " · " + o.a[2], o.a[3], [o.a[4], "التاريخ: " + o.a[5], "الرقم: " + o.a[6]], "امسح الرمز للتحقق من الأصالة", "#5aa9d6"))) alert("الرابط أطول من أن يحمله رمز QR."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-5 w-5" />بطاقة الوثيقة للمشاركة (صورة)</button>
        <a href={waUrl("وثيقتك الموقّعة، افتح الرابط للتحقق من أصالتها:\n" + o.link)} target="_blank" rel="noopener noreferrer" className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Share2 className="h-5 w-5" />إرسال عبر واتساب</a>
      </div>
    </Card>
  );
}

/* ---------------- registry + settings ---------------- */
function RegistryView({ reg, rev }: { reg: any; rev: any }) {
  return (
    <motion.div key="registry" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-reg" title="سجل الجهات" sub="الجهات المسجّلة ومفاتيحها العامة، وقائمة الوثائق الملغاة. الملفان في المستودع ويُحدَّثان بطلب سحب." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>الجهات</CardTitle>{reg?.note ? <p className="mt-2 rounded-2xl bg-[var(--fy-amber-bg)] px-4 py-2.5 text-sm text-[var(--fy-amber)]">{reg.note}</p> : null}
          <ul className="mt-3 grid gap-2">{(reg?.issuers || []).map((i: any) => <li key={i.id} className="rounded-2xl bg-muted px-4 py-3"><p className="font-semibold">{i.name}{i.local ? <span className="ms-2 text-xs text-[var(--fy-faint)]">على هذا الجهاز</span> : null}</p><p dir="ltr" className="break-all text-start text-xs text-[var(--fy-faint)]">{i.id} · {i.fingerprint}</p></li>)}</ul>
          {reg && !(reg.issuers || []).length ? <p className="mt-3 leading-[1.9] text-muted-foreground">لا توجد جهات بعد. أنشئ مفتاحاً من «إصدار» لتظهر جهتك هنا.</p> : null}{!reg ? <p className="mt-3 text-muted-foreground">تعذر تحميل السجل.</p> : null}</Card>
        <Card><CardTitle>الوثائق الملغاة</CardTitle>
          <ul className="mt-3 grid gap-2">{(rev?.revoked || []).map((r: any) => <li key={r.issuer + r.serial} className="rounded-2xl bg-muted px-4 py-3"><p dir="ltr" className="text-start font-semibold">{r.issuer} / {r.serial}</p><p className="text-sm text-muted-foreground">{r.reason || "بدون سبب مذكور"}</p></li>)}</ul>
          {rev && !rev.revoked?.length ? <p className="mt-3 text-muted-foreground">لا توجد وثائق ملغاة.</p> : null}</Card>
      </div>
    </motion.div>
  );
}
function SettingsView({ dark, setDark, accent, setAccent }: { dark: boolean; setDark: (b: boolean) => void; accent: string; setAccent: (a: string) => void }) {
  const [bk, setBk] = useState("");
  return (
    <motion.div key="settings" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-set" title="الإعدادات" sub="المظهر وحدود المشروع." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>المظهر</CardTitle>
          <div className="mt-4"><Seg id="theme" label="السمة" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ id: "light", label: "فاتح" }, { id: "dark", label: "داكن" }]} /></div>
          <p className="mb-2 mt-5 text-sm font-medium text-muted-foreground">اللون</p>
          <div className="flex gap-3">{ACCENTS.map((a) => <button key={a[0]} type="button" aria-label={a[1]} aria-pressed={accent === a[0]} onClick={() => setAccent(a[0])} className="fy-focus grid h-11 w-11 place-items-center rounded-full" style={{ background: a[0], boxShadow: accent === a[0] ? "0 0 0 3px var(--card),0 0 0 5px " + a[0] : undefined }}>{accent === a[0] ? <Check className="h-5 w-5 text-white" /> : null}</button>)}</div></Card>
        <Card><CardTitle>نسخة احتياطية</CardTitle><p className="mt-2 leading-[1.9] text-muted-foreground">مفاتيح الجهات وسجلها المحلي وسجل فحوصاتك محفوظة في متصفحك فقط. احفظ نسخة في ملف. النسخة تحوي المفاتيح الخاصة فاحفظها في مكان آمن.</p>
          <div className="mt-4 grid gap-3"><button id="bk-export" type="button" onClick={() => { const n = exportBackup("khatm-", "khatm-backup.json"); setBk(n ? "حُفظت النسخة (" + n + " عناصر)." : "لا توجد بيانات لحفظها بعد."); }} className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium"><Download className="h-4 w-4" />حفظ نسخة احتياطية</button>
            <label className="fy-ghost fy-focus flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full font-medium"><Upload className="h-4 w-4" />استعادة من ملف<input id="bk-import" type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const n = await importBackup(f, "khatm-"); setBk("استُعيدت " + n + " عناصر. أعد فتح الصفحة."); } catch { setBk("الملف ليس نسخة احتياطية صالحة لهذا التطبيق."); } }} /></label>
            {bk ? <p id="bk-msg" role="status" className="text-sm text-muted-foreground">{bk}</p> : null}</div></Card>
        <Card><CardTitle>حدود صريحة</CardTitle>
          <ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>التوقيع يثبت أن الوثيقة لم تتغير وأنها صدرت عمّن يملك المفتاح. أما أن الجهة حقيقية فيعتمد على سجل تديره سلطة موثوقة.</li><li>سجل المستودع فارغ حتى تُضاف إليه جهة حقيقية. الجهات التي تنشئها هنا تُحفظ على جهازك فقط، فلا يراها غيرك.</li><li>لا يوجد مستخدمون بعد، وهو نموذج أولي يعمل فعلاً.</li><li>الإلغاء يتطلب تحديث ملف revoked.json.</li></ul></Card>
      </div>
    </motion.div>
  );
}

/* ---------------- app ---------------- */
export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1)), [dark, setDark] = useState(() => localStorage.getItem("khatm-dark") === "1"), [accent, setAccent] = useState(() => localStorage.getItem("khatm-accent") || "#1f6a99");
  const [stats, setStats] = useState<any>(C.getStats()), [reg, setReg] = useState<any>(null), [rev, setRev] = useState<any>(null);
  useEffect(() => { const h = () => { setHash(location.hash.slice(1)); scrollTop(); }; addEventListener("hashchange", h); C.loadRegistry().then(setReg); C.loadRevoked().then(setRev); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { localStorage.setItem("khatm-dark", dark ? "1" : "0"); localStorage.setItem("khatm-accent", accent); document.documentElement.style.background = dark ? "#0b1d2a" : "#ffffff"; }, [dark, accent]);
  const parsed = useMemo(() => (hash.startsWith("v=") ? C.parseLink(hash) : null), [hash]);
  const view: View = hash === "issue" ? "issue" : hash === "registry" ? "registry" : hash === "settings" ? "settings" : "verify";
  const landing = hash === "";
  const go = (v: View) => { location.hash = NAV.find((n) => n.id === v)!.hash || "#app"; };
  const refresh = () => setStats(C.getStats());
  useEffect(() => { if (parsed) { /* count once per result view */ } }, [parsed]);
  const counted = useRef("");
  const onDone = () => { if (parsed && counted.current !== parsed.raw) { counted.current = parsed.raw; C.verifyLink(parsed).then((r) => { C.bump(r.state); refresh(); }); } };
  if (landing) return <MotionConfig reducedMotion="user"><style>{FONT_CSS}</style><Land /></MotionConfig>;
  return (
    <MotionConfig reducedMotion="user">
      <style>{STYLE}{FONT_CSS}{"@media print{"+BASEP+"}"}</style>
      <div dir="rtl" lang="ar" className={`fy-root min-h-screen ${dark ? "fy-dark" : ""}`} style={{ ["--fy-a" as any]: accent }}>
        <div className="mx-auto flex max-w-[1500px] gap-5 p-3 pb-[110px] lg:p-5 lg:pb-5">
          {landing ? null : <Sidebar view={view} go={go} stats={stats} />}
          <div className="min-w-0 flex-1">
            <header className="mb-5 flex items-center gap-3 px-1 pt-1">
              <a href={landing ? "#" : "#app"} aria-label="الرئيسية" className={`flex items-center gap-2.5 ${landing ? "" : "lg:hidden"}`}><Logo className="h-10 w-10 text-[var(--fy-mark)]" /><Wordmark size={32} /></a>
              <span className="ms-auto hidden items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted-foreground shadow-[var(--fy-shadow)] sm:flex"><span className="h-2 w-2 rounded-full bg-[var(--fy-700)]" />يعمل بدون إنترنت بعد أول تحميل</span>
              <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="fy-focus ms-auto grid h-11 w-11 place-items-center rounded-full bg-card shadow-[var(--fy-shadow)] sm:ms-0">{dark ? <Sun className="h-5 w-5" strokeWidth={1.7} /> : <Moon className="h-5 w-5" strokeWidth={1.7} />}</button>
            </header>
            <main>
              <AnimatePresence mode="wait">
                {!landing && view === "verify" && !parsed ? <FirstRun k="khatm-fr" title="ثلاث خطوات للبدء" steps={["الصق رابط الوثيقة أو امسح رمز QR، وسيُفحص التوقيع على جهازك.", "النتيجة تقول لك إن كانت الوثيقة سليمة أو مُعدّلة أو من جهة غير معروفة أو ملغاة.", "كل شيء يعمل دون خادم ودون إنترنت بعد أول تحميل، والمشروع نموذج أولي غير مسجّل."]} /> : null}
                {!landing && view === "verify" ? <VerifyView key={"v" + (parsed ? parsed.raw.slice(-12) : "")} parsed={parsed} stats={stats} refresh={onDone} issuers={reg?.issuers?.length || 0} revoked={rev?.revoked?.length || 0} /> : null}
                {!landing && view === "issue" ? <IssueView key="i" /> : null}
                {!landing && view === "registry" ? <RegistryView key="r" reg={reg} rev={rev} /> : null}
                {!landing && view === "settings" ? <SettingsView key="s" dark={dark} setDark={setDark} accent={accent} setAccent={setAccent} /> : null}
              </AnimatePresence>
            </main>
            <footer className="mt-8 border-t border-[var(--border)] px-1 pt-4 text-[13px] leading-[1.9] text-[var(--fy-faint)]">
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
              <p>ختم نموذج أولي مفتوح المصدر. لا خادم ولا تتبع.</p>
              <p>التصميم مبني على قطعة مجانية «Project Management Dashboard» من Code and Chill (21st.dev)، بإعادة تخصيص كاملة. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
            </footer>
          </div>
        </div>
        {landing ? null : <TabBar view={view} go={go} />}
      </div>
    </MotionConfig>
  );
}
