// Écran 404 commun : photo plein cadre, message court, retour à l'accueil. Composant serveur sans contexte : il sert aussi à
// global-not-found.jsx, qui contourne les layouts (d'où les liens <a> simples).
import BrandName from "@/components/brand/BrandName.jsx";
import { PHOTOS } from "@/components/afrique-photos.js";

const COPY = {
  fr: { title: "Cette page n'existe pas.", lead: "Le lien est peut-être ancien, ou l'adresse contient une faute.", home: "Retour à l'accueil", services: "Voir les services" },
  en: { title: "This page does not exist.", lead: "The link may be old, or the address may contain a typo.", home: "Back to home", services: "See the services" },
};

export default function NotFoundPanel({ lang = "fr" }) {
  const c = COPY[lang] || COPY.fr;
  const p = PHOTOS.falls;
  return (
    <main lang={lang} className="relative isolate flex min-h-dvh flex-col justify-between overflow-hidden bg-ink-fixed p-6 text-cream-fixed sm:p-12">
      <img src={p.src} alt="" width={p.w} height={p.h} style={{ objectPosition: p.pos }} className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(var(--scrim)/0.95)_0%,rgb(var(--scrim)/0.55)_50%,rgb(var(--scrim)/0.45)_100%)]" />
      <a href="/" className="w-fit text-[1.6rem]"><BrandName /></a>
      <div className="max-w-2xl pb-4">
        <h1 className="text-balance font-display text-4xl leading-[1.05] tracking-[-0.02em] sm:text-6xl"><span className="mb-4 block font-sans text-base font-semibold tracking-normal text-cream-fixed/75">404</span>{c.title}</h1>
        <p className="mt-4 text-lg text-cream-fixed/80">{c.lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/" className="rounded-full bg-cream-fixed px-6 py-3.5 text-sm font-medium text-ink-fixed transition-colors hover:bg-white">{c.home}</a>
          <a href="/infos#explorer" className="rounded-full bg-white/10 px-6 py-3.5 text-sm font-medium ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20">{c.services}</a>
        </div>
      </div>
    </main>
  );
}
