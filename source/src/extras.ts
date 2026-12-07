import qrcode from "qrcode-generator";
const save = (name: string, href: string) => { const a = document.createElement("a"); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
export function exportBackup(prefix: string, name: string): number {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(prefix)) data[k] = localStorage.getItem(k) || ""; }
  const blob = new Blob([JSON.stringify({ app: prefix, v: 1, data })], { type: "application/json" });
  const u = URL.createObjectURL(blob); save(name, u); setTimeout(() => URL.revokeObjectURL(u), 4000);
  return Object.keys(data).length;
}
export async function importBackup(file: File, prefix: string): Promise<number> {
  if (file.size > 2_000_000) throw new Error("size");
  const j = JSON.parse(await file.text());
  if (!j || j.app !== prefix || typeof j.data !== "object") throw new Error("format");
  let n = 0;
  for (const [k, v] of Object.entries(j.data as Record<string, unknown>)) { if (typeof v === "string" && k.startsWith(prefix) && v.length < 400_000) { localStorage.setItem(k, v); n++; } }
  return n;
}
/** QR as a PNG with a quiet zone, for printing or saving to the phone gallery. */
export function downloadQr(text: string, name: string): boolean {
  let q; try { q = qrcode(0, "L"); q.addData(text); q.make(); } catch { return false; }
  const n = q.getModuleCount(), cell = Math.max(6, Math.floor(1100 / (n + 8))), pad = cell * 4, size = n * cell + pad * 2;
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell);
  save(name, c.toDataURL("image/png")); return true;
}
export const waUrl = (text: string) => "https://wa.me/?text=" + encodeURIComponent(text);
