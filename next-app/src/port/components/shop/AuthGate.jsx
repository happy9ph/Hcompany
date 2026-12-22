"use client";
import { useLocation } from "@/port/router.jsx";
import { SignInCard } from "@/components/site/SiteKit.jsx";
import ShopLayout from "./ShopLayout.jsx";
import { Spinner, useShopUi } from "./Shared.jsx";
import { useUser } from "../../context/Usercontext.jsx";

/** Affiche `children` uniquement pour un utilisateur connecté, sinon invite à se connecter. */
export default function AuthGate({ children, message }) {
  const ui = useShopUi().common;
  const { isAuthenticated, isLoading } = useUser();
  const loc = useLocation();
  if (isLoading) return <ShopLayout><Spinner label={ui.loading} /></ShopLayout>;
  if (!isAuthenticated) {
    const redirectTo = loc.pathname + loc.search;
    return (
      <ShopLayout width="max-w-5xl">
        <SignInCard photo="fabric" message={message || ui.signInRequired} redirectTo={redirectTo} />
      </ShopLayout>
    );
  }
  return children;
}
