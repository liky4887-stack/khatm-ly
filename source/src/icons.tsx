import type { SVGProps } from "react";
export type LucideIcon = (p: SVGProps<SVGSVGElement>) => any;
type P = SVGProps<SVGSVGElement> & { strokeWidth?: number };
/* Original icon set: square caps, mitered joins, a soft filled plate behind each stroke. */
const mk = (plate: string, d: string): LucideIcon => ({ strokeWidth, size, ...p }: P & { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth ? Math.max(1.8, strokeWidth) : 1.9} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" {...p}>
    {plate ? <path d={plate} fill="currentColor" fillOpacity={0.14} stroke="none" /> : null}<path d={d} />
  </svg>
);
export const Check = mk("", "M4.5 12.5l5 5L19.5 6.5");
export const X = mk("", "M5 5l14 14M19 5L5 19");
export const ArrowUpRight = mk("", "M6 18L18 6M8 6h10v10");
export const Copy = mk("M9 9h11v11H9z", "M9 9h11v11H9zM15 9V4H4v11h5");
export const Download = mk("", "M12 4v11M7 11l5 5 5-5M4 20h16");
export const ImageUp = mk("M3 8h18v12H3z", "M3 8h18v12H3zM3 17l5-4 4 3 3-2 6 4M16 4V1M13 3.5L16 1l3 2.5");
export const Lock = mk("M5 11h14v9H5z", "M5 11h14v9H5zM8 11V8a4 4 0 018 0v3");
export const Unlock = mk("M5 11h14v9H5z", "M5 11h14v9H5zM8 11V8a4 4 0 017.5-2");
export const Moon = mk("M19 14.5A8 8 0 019.500 5 8 8 0 1019 14.500z", "M19 14.500A8 8 0 019.500 5a8 8 0 109.500 9.500z");
export const Sun = mk("M8 8h8v8H8z", "M8.500 8.500h7v7h-7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2");
export const Printer = mk("M3 9h18v8H3z", "M7 9V3h10v6M3 9h18v8h-4M7 14h10v7H7zM7 17H3V9");
export const Settings = mk("M12 8a4 4 0 100 8 4 4 0 000-8z", "M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 2v3.500M12 18.500V22M2 12h3.500M18.500 12H22M5 5l2.500 2.500M16.500 16.500L19 19M19 5l-2.500 2.500M7.500 16.500L5 19");
export const ShieldCheck = mk("M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z", "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5");
export const ShieldAlert = mk("M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z", "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM12 8v5M12 16v1");
export const ShieldQuestion = mk("M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z", "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9.500 9.500a2.500 2.500 0 114 2c-1 .7-1.500 1-1.500 2.500M12 16.500v.5");
export const FilePlus2 = mk("M5 3h9l5 5v13H5z", "M5 3h9l5 5v13H5zM14 3v5h5M12 11v7M8.500 14.500h7");
export const FileCheck2 = mk("M5 3h9l5 5v13H5z", "M5 3h9l5 5v13H5zM14 3v5h5M8.500 15l2.500 2.500 4.500-5");
export const FileSignature = mk("M5 3h9l5 5v13H5z", "M5 3h9l5 5v13H5zM14 3v5h5M8 17c1.500-3 2.500-3 3 0s1.500 1 3-1");
export const PenLine = mk("M4 20l1-5L16 4l4 4L9 19z", "M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4M12 21h9");
export const ScrollText = mk("M6 3h12v15a3 3 0 01-3 3H6z", "M6 3h12v15a3 3 0 01-3 3H6zM6 3a3 3 0 00-3 3v1h3M9 8h6M9 12h6M9 16h3");
export const ScanLine = mk("", "M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10");
export const Camera = mk("M3 7h4l2-3h6l2 3h4v13H3z", "M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z");
export const Bell = mk("M5 17V11a7 7 0 0114 0v6z", "M5 17V11a7 7 0 0114 0v6l2 2H3zM10 21h4");
export const HeartPulse = mk("M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 14.500 12 20 12 20z", "M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500C21 14.500 12 20 12 20zM6 12h3l1.500-3 3 6 1.500-3h3");
export const KeyRound = mk("M8 5a4.500 4.500 0 100 9 4.500 4.500 0 000-9z", "M8 5a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM12 13l8 8M17 18l2-2M15 16l2-2");
export const Phone = mk("M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z", "M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z");
export const QrCode = mk("", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v1M14 20h1M18 18h3v3h-3zM6 6h1M17 6h1M6 17h1");
export const ClipboardList = mk("M5 5h14v16H5z", "M5 5h14v16H5zM9 3h6v4H9zM9 12h6M9 16h6");
export const Coins = mk("M3 8a6 3 0 1012 0A6 3 0 003 8z", "M3 8a6 3 0 1012 0A6 3 0 003 8zM3 8v4c0 1.700 2.700 3 6 3M3 12v4c0 1.700 2.700 3 6 3M15 11a6 3 0 016 3v5c0 1.700-2.700 3-6 3-1 0-2-.1-3-.4");
export const LayoutDashboard = mk("M3 3h8v10H3z", "M3 3h8v10H3zM14 3h7v6h-7zM14 12h7v9h-7zM3 16h8v5H3z");
export const Receipt = mk("M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21z", "M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21zM9 8h6M9 12h6");
export const SquarePlus = mk("M4 4h16v16H4z", "M4 4h16v16H4zM12 8v8M8 12h8");
export const Share2 = mk("M3 6h9v12H3z", "M3 6h9v12H3zM12 12h9M17 8l4 4-4 4");
export const Upload = mk("", "M12 16V4M7 8l5-5 5 5M4 20h16");
