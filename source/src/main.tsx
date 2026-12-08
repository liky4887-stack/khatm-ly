import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import App from "./App";
import Legal, { isLegal } from "./legal";
import "./index.css";
function Root() { const [h, setH] = useState(location.hash.slice(1)); useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []); return isLegal(h) ? <Legal page={h} /> : <App />; }
createRoot(document.getElementById("root")!).render(<Root />);
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./sw.js").catch(() => {});
