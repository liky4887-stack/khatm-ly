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

/** Share card PNG (1080 x 1350): title, a few lines, QR and a note. Everything shown is the data already in the link. */
export async function downloadCard(link: string, file: string, title: string, big: string, lines: string[], note: string, accent: string): Promise<boolean> {
  let q; try { q = qrcode(0, "L"); q.addData(link); q.make(); } catch { return false; }
  try { await document.fonts.load("700 40px 'Readex Pro'"); } catch {}
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H); g.strokeStyle = accent; g.lineWidth = 8; g.beginPath(); g.roundRect(24, 24, W - 48, H - 48, 40); g.stroke();
  g.direction = "rtl"; g.textAlign = "right"; const R = W - 90;
  g.fillStyle = "#555"; g.font = "600 40px 'Readex Pro', sans-serif"; g.fillText(title.slice(0, 40), R, 130);
  g.fillStyle = "#111"; g.font = "700 76px 'Readex Pro', sans-serif"; g.fillText(big.slice(0, 22), R, 245);
  g.fillStyle = accent; g.fillRect(W - 90 - 160, 285, 160, 8);
  g.fillStyle = "#222"; g.font = "500 42px 'Readex Pro', sans-serif"; let y = 380;
  for (const l of lines.slice(0, 6)) { g.fillText(l.slice(0, 38), R, y); y += 76; }
  const n = q.getModuleCount(), cell = Math.floor(460 / (n + 6)), pad = cell * 3, size = n * cell + pad * 2, x0 = (W - size) / 2, y0 = 790;
  g.fillStyle = "#fff"; g.fillRect(x0, y0, size, size); g.strokeStyle = "#ddd"; g.lineWidth = 2; g.strokeRect(x0, y0, size, size); g.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(x0 + pad + k * cell, y0 + pad + r * cell, cell, cell);
  g.textAlign = "center"; g.fillStyle = "#444"; g.font = "400 32px 'Readex Pro', sans-serif"; g.fillText(note.slice(0, 60), W / 2, y0 + size + 56);
  save(file, c.toDataURL("image/png")); return true;
}
