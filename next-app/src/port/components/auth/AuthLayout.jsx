"use client";
import BrandName from "@/components/brand/BrandName.jsx";
import { Photo } from "@/components/site/SiteKit.jsx";
import { motion } from "framer-motion";
import { Link } from "@/port/router.jsx";

/**
 * Mise en page partagée par toutes les pages d'authentification : un
 * panneau de formulaire à gauche, un panneau visuel de marque à droite
 * (masqué sur mobile). Cohérent d'une page à l'autre plutôt que chaque
 * page ait sa propre mise en page.
 */
export default function AuthLayout({ children, visual }) {
  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-cream">
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-16">
        <Link to="/" className="mb-12 inline-flex w-fit text-[1.6rem] text-ink"><BrandName /></Link>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          {children}
        </motion.div>
      </div>

      <div className="relative m-4 hidden overflow-hidden rounded-[2rem] bg-ink-fixed lg:block" aria-hidden="true">
        <Photo name="money" eager className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-fixed/95 via-ink-fixed/40 to-ink-fixed/10" />
        <div className="relative flex h-full items-end justify-center p-12">{visual}</div>
      </div>
    </main>
  );
}
