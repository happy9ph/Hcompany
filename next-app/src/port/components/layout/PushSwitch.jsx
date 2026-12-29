"use client";
import { useEffect, useState } from "react";
import { useUser } from "../../context/Usercontext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { disablePush, enablePush, syncPush } from "../../lib/push.js";

const HELP = {
  fr: {
    off: "Même quand le site est fermé.", on: "Activées sur cet appareil.",
    blocked: "Bloquées par votre navigateur. Autorisez-les dans les réglages de ce site.",
    install: "Sur iPhone et iPad, ajoutez d'abord le site à l'écran d'accueil (Partager, puis « Sur l'écran d'accueil »).",
    error: "Votre navigateur n'a pas pu changer ce réglage. Réessayez.",
  },
  en: {
    off: "Even when the site is closed.", on: "On for this device.",
    blocked: "Blocked by your browser. Allow them in this site's settings.",
    install: "On iPhone and iPad, first add the site to your home screen (Share, then “Add to Home Screen”).",
    error: "Your browser could not change this setting. Try again.",
  },
};

/** Réglage « notifications sur cet appareil », au pied de la cloche. Absent si le navigateur ou le serveur ne les propose pas. */
export default function PushSwitch() {
  const { withAuth } = useUser();
  const { lang } = useLanguage();
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    syncPush(withAuth, lang).then((s) => alive && setState(s));
    return () => { alive = false; };
  }, [withAuth, lang]);

  const h = HELP[lang] ?? HELP.fr;
  if (!h[state]) return null;
  async function toggle() {
    setBusy(true);
    setFailed(false);
    try {
      if (state === "on") { await disablePush(withAuth); setState("off"); } else setState(await enablePush(withAuth, lang));
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line px-4 py-3" data-push={state}>
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink" id="push-label">{lang === "fr" ? "Recevoir sur cet appareil" : "Receive on this device"}</p>
        <p className="mt-0.5 text-xs text-ink-soft" role={failed ? "alert" : undefined}>{failed ? h.error : h[state]}</p>
      </div>
      {(state === "on" || state === "off") && (
        <button
          type="button" role="switch" aria-checked={state === "on"} aria-labelledby="push-label" disabled={busy} onClick={toggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${state === "on" ? "bg-coffee" : "bg-ink/25"}`}
        >
          <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${state === "on" ? "translate-x-5" : ""}`} />
        </button>
      )}
    </div>
  );
}
