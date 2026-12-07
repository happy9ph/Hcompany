"use client";
import { useTheme } from "@/context/ThemeContext.jsx";
import Icon from "@/components/ui/Icon.jsx";
export default function ThemeToggle({ className = "" }) {
  const { effective, setMode } = useTheme();
  const dark = effective === "dark";
  return (<button type="button" onClick={() => setMode(dark ? "light" : "dark")} aria-label={dark ? "Passer au thème clair" : "Passer au thème sombre"} className={"tap grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-latte-soft hover:text-ink " + className}><Icon name={dark ? "Sun" : "Moon"} size={18} /></button>);
}
