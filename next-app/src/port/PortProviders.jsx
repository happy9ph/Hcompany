"use client";
import { LanguageProvider } from "@/port/context/LanguageContext.jsx";
import { RegionProvider } from "@/port/context/RegionContext.jsx";
import { ToastProvider } from "@/port/context/ToastContext.jsx";
import { CartProvider } from "@/port/context/CartContext.jsx";
import { UserProvider } from "@/port/context/Usercontext.jsx";
import CookieNotice from "@/port/components/ui/CookieNotice.jsx";
import ClientOnly from "@/port/ClientOnly.jsx";
import SupportChat from "@/port/components/support/SupportChat.jsx";

// Providers provisoires pour les pages portées de Vite (langue, région, toasts, utilisateur factice).
export default function PortProviders({ children, clientOnly = false }) {
  const body = (
    <LanguageProvider><RegionProvider><ToastProvider><UserProvider><CartProvider>
      {children}
      <CookieNotice />
      <SupportChat />
    </CartProvider></UserProvider></ToastProvider></RegionProvider></LanguageProvider>
  );
  return clientOnly ? <ClientOnly>{body}</ClientOnly> : body;
}
