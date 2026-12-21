// Pré-production (bascule Vite → Next) : métadonnées publiques reprises de index.html (Vite).
// L'indexation par les moteurs n'est ouverte QUE si le build reçoit HC_SITE_PUBLIC=1 (variable Vercel de Production
// uniquement). Partout ailleurs (aperçus, CI, postes de test) les pages restent « noindex, nofollow ».
export const SITE_PUBLIC = process.env.HC_SITE_PUBLIC === "1";

export const SITE_METADATA = {
  title: "H-Company — L'informatique qui relie le business",
  description:
    "H-Company conçoit, développe et connecte : cybersécurité, développement web & mobile, design, IT et maintenance, réunis dans un même réseau de partenaires.",
  icons: {
    icon: [
      { url: "/logo-icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  ...(SITE_PUBLIC ? {} : { robots: { index: false, follow: false } }),
};

export const SITE_VIEWPORT = { themeColor: "#10140F" };
