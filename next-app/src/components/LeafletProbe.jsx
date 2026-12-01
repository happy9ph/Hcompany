"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
export default function LeafletProbe() {
  const ref = useRef(null); const [s, setS] = useState("init");
  useEffect(() => { let map; (async () => { const L = (await import("leaflet")).default; map = L.map(ref.current).setView([-15.4, 28.3], 5); setS("ok : carte créée"); })().catch((e) => setS("ERREUR " + e.message)); return () => map?.remove(); }, []);
  return (<div><p className="text-sm" data-testid="leaflet">leaflet : {s}</p><div ref={ref} style={{ height: 120 }} /></div>);
}
