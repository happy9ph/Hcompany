"use client";
// Contrôle de compatibilité des dépendances sensibles sous Next.js + React 19 (M1) : rendu réel, pas seulement l'import.
import dynamic from "next/dynamic";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis } from "recharts";
import { useTheme } from "@/context/ThemeContext.jsx";

const LeafletProbe = dynamic(() => import("./LeafletProbe.jsx"), { ssr: false, loading: () => <p>Leaflet…</p> });
const ThreeProbe = dynamic(() => import("./ThreeProbe.jsx"), { ssr: false, loading: () => <p>Three…</p> });
const data = [{ n: "a", v: 3 }, { n: "b", v: 5 }, { n: "c", v: 2 }];

export default function CompatCheck() {
  const { mode, effective, setMode } = useTheme();
  const [pdf, setPdf] = useState("—"), [qr, setQr] = useState("—");
  async function runPdf() { const { jsPDF } = await import("jspdf"); const d = new jsPDF(); d.text("ok", 10, 10); setPdf(`ok (${d.output("arraybuffer").byteLength} octets)`); }
  async function runQr() { const QR = (await import("qrcode")).default; setQr((await QR.toDataURL("hcompany")).slice(0, 22) + "…"); }
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} data-testid="framer" className="rounded-2xl border border-line bg-surface p-4 flex items-center gap-2"><Check size={16} /> framer-motion + lucide-react</motion.div>
      <div className="rounded-2xl border border-line bg-surface p-4" data-testid="recharts"><p className="mb-2 text-sm">recharts</p><div style={{ width: 240, height: 90 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="n" /><Bar dataKey="v" fill="#6F4A34" /></BarChart></ResponsiveContainer></div></div>
      <div className="rounded-2xl border border-line bg-surface p-4"><p className="text-sm mb-2">thème : mode={mode} · effectif={effective}</p>{["light", "dark", "system"].map((m) => <button key={m} onClick={() => setMode(m)} className="mr-2 rounded-full border border-line px-3 py-1 text-sm">{m}</button>)}</div>
      <div className="rounded-2xl border border-line bg-surface p-4"><LeafletProbe /></div>
      <div className="rounded-2xl border border-line bg-surface p-4"><ThreeProbe /></div>
      <div className="rounded-2xl border border-line bg-surface p-4 text-sm"><button onClick={runPdf} className="mr-3 underline">jsPDF</button><span data-testid="pdf">{pdf}</span><br /><button onClick={runQr} className="mr-3 underline">qrcode</button><span data-testid="qr">{qr}</span></div>
    </div>
  );
}
