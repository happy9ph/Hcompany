"use client";
import { useEffect, useState } from "react";
export default function ThreeProbe() {
  const [s, setS] = useState("init");
  useEffect(() => { import("three").then((T) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial()); setS(`ok : maillage ${m.geometry.type}, three r${T.REVISION}`); }).catch((e) => setS("ERREUR " + e.message)); }, []);
  return <p className="text-sm" data-testid="three">three : {s}</p>;
}
