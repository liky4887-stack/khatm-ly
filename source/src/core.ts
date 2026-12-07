import qrcode from "qrcode-generator";
import jsQR from "jsqr";
export const ALG = { name: "ECDSA", namedCurve: "P-256" } as const, SIG = { name: "ECDSA", hash: "SHA-256" } as const;
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64uEnc = (bytes: ArrayBuffer | Uint8Array) => { let s = ""; new Uint8Array(bytes as any).forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const b64uDec = (str: string) => { let b = str.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; const bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
const msgBytes = (arr: any[]) => enc.encode(JSON.stringify(arr));
export const pubOf = (j: any) => ({ kty: j.kty, crv: j.crv, x: j.x, y: j.y });
export async function fingerprint(j: any) { const h = await crypto.subtle.digest("SHA-256", enc.encode(JSON.stringify([j.crv, j.x, j.y]))); return Array.from(new Uint8Array(h)).map((b) => ("0" + b.toString(16)).slice(-2)).join("").slice(0, 32); }
export type Parsed = { arr: string[]; sig: Uint8Array; raw: string };
const validArr = (a: any) => { if (!Array.isArray(a) || a.length !== 8 || a[0] !== 1) return false; for (let i = 1; i < 8; i++) if (typeof a[i] !== "string" || a[i].length > 200) return false; return true; };
export function parseLink(h: string): Parsed | null {
  const m = /^v=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(h); if (!m) return null;
  try { const arr = JSON.parse(dec.decode(b64uDec(m[1]))), sig = b64uDec(m[2]); if (!validArr(arr) || sig.length !== 64) return null; return { arr, sig, raw: h }; } catch { return null; }
}
export const linkHash = (arr: any[], sig: Uint8Array | ArrayBuffer) => "v=" + b64uEnc(enc.encode(JSON.stringify(arr))) + "." + b64uEnc(sig);
const getJson = (u: string) => fetch(u, { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
const LK = "khatm-issuers";
const localIssuers = (): any[] => { try { const a = JSON.parse(localStorage.getItem(LK) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } };
export function addLocalIssuer(k: any) { const a = localIssuers().filter((x) => x.id !== k.issuer); a.push({ id: k.issuer, name: k.name, fingerprint: k.fp, jwk: pubOf(k.jwk), local: true }); localStorage.setItem(LK, JSON.stringify(a)); }
export const loadRegistry = () => getJson("issuers.json").catch(() => null).then((r) => { const loc = localIssuers(); if (!r && !loc.length) return r; const base = r && Array.isArray(r.issuers) ? r : { issuers: [] }; return { ...base, issuers: [...base.issuers, ...loc.filter((l) => !base.issuers.some((b: any) => b.id === l.id))] }; });
export const loadRevoked = () => getJson("revoked.json").catch(() => null);
export type Result = { arr: string[]; reg: any; rev: any; issuer: any; state: "valid" | "tampered" | "revoked" | "unknown"; detail: string };
export async function verifyLink(p: Parsed): Promise<Result> {
  const [reg, rev] = await Promise.all([loadRegistry(), loadRevoked()]);
  const a = p.arr, id = a[1]; const out: Result = { arr: a, reg, rev, issuer: null, state: "unknown", detail: "" };
  if (!reg || !Array.isArray(reg.issuers)) { out.detail = "تعذر تحميل سجل الجهات. اتصل بالإنترنت مرة واحدة ثم أعد المحاولة."; return out; }
  const iss = reg.issuers.find((x: any) => x.id === id);
  if (!iss) { out.detail = "جهة الإصدار «" + id + "» غير موجودة في سجل الجهات، فلا يمكن الحكم على الأصالة."; return out; }
  out.issuer = iss;
  try {
    const k = await crypto.subtle.importKey("jwk", pubOf(iss.jwk), ALG, false, ["verify"]);
    const ok = await crypto.subtle.verify(SIG, k, p.sig as BufferSource, msgBytes(a) as BufferSource);
    if (!ok) { out.state = "tampered"; out.detail = "البيانات لا تطابق التوقيع. تم تغيير الوثيقة أو أن التوقيع غير صحيح."; return out; }
    const rv = rev && Array.isArray(rev.revoked) ? rev.revoked.find((x: any) => x.issuer === id && x.serial === a[6]) : null;
    if (rv) { out.state = "revoked"; out.detail = "التوقيع سليم لكن الجهة ألغت هذه الوثيقة." + (rv.reason ? " السبب: " + rv.reason : ""); return out; }
    if (!rev) out.detail = "تنبيه: تعذر تحميل قائمة الإلغاء، لم يُتحقق من الإلغاء.";
    out.state = "valid"; if (iss.local) out.detail = "التوقيع سليم، لكن الجهة مضافة على هذا الجهاز فقط وليست في سجل المستودع."; return out;
  } catch { out.state = "tampered"; out.detail = "تعذر فحص التوقيع."; return out; }
}
export type Key = { issuer: string; name: string; jwk: any; fp: string };
export async function genKey(id: string, name: string): Promise<Key> { const kp = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]); const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey); return { issuer: id, name, jwk, fp: await fingerprint(jwk) }; }
export async function keyFromObj(o: any): Promise<Key> {
  if (!o || !o.jwk || o.jwk.kty !== "EC" || o.jwk.crv !== "P-256" || !o.jwk.d || typeof o.issuer !== "string") throw new Error("bad");
  await crypto.subtle.importKey("jwk", o.jwk, ALG, false, ["sign"]);
  return { issuer: o.issuer, name: String(o.name || o.issuer).slice(0, 60), jwk: o.jwk, fp: await fingerprint(o.jwk) };
}
export async function signArr(key: Key, arr: string[]) { const k = await crypto.subtle.importKey("jwk", key.jwk, ALG, false, ["sign"]); return new Uint8Array(await crypto.subtle.sign(SIG, k, msgBytes(arr) as BufferSource)); }
export function qrDataUrl(text: string, cell = 5) { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createDataURL(cell, 0); }
export function decodeImage(file: File): Promise<string | null> {
  return new Promise((res) => {
    const img = new Image(); img.onload = () => {
      const sc = Math.min(1, 1600 / Math.max(img.width, img.height)), pw = Math.round(img.width * sc), ph = Math.round(img.height * sc), pad = 48;
      const cv = document.createElement("canvas"); cv.width = pw + pad * 2; cv.height = ph + pad * 2; const cx = cv.getContext("2d")!; cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, pad, pad, pw, ph);
      const d = cx.getImageData(0, 0, cv.width, cv.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" }); URL.revokeObjectURL(img.src); res(r ? r.data : null);
    }; img.onerror = () => res(null); img.src = URL.createObjectURL(file);
  });
}
export { jsQR };
export const today = () => new Date().toISOString().slice(0, 10);
export const baseUrl = () => location.href.split("#")[0];
// device counters (real, local only)
export const getStats = () => { try { return JSON.parse(localStorage.getItem("khatm-stats") || "{}"); } catch { return {}; } };
export const bump = (state: string) => { const s = getStats(); s.total = (s.total || 0) + 1; s[state] = (s[state] || 0) + 1; try { localStorage.setItem("khatm-stats", JSON.stringify(s)); } catch {} return s; };
export const getHist = (): any[] => { try { return JSON.parse(localStorage.getItem("khatm-hist") || "[]"); } catch { return []; } };
export const addHist = (p: Parsed, state: string) => { const h = getHist().filter((x) => x.k !== p.raw); h.unshift({ k: p.raw, n: p.arr[3].slice(0, 40), s: state, t: today() }); try { localStorage.setItem("khatm-hist", JSON.stringify(h.slice(0, 8))); } catch {} };
