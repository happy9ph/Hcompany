"use client";
import { useLocation } from "@/port/router.jsx";
import { SignInCard } from "@/components/site/SiteKit.jsx";
import LodgeLayout from "./LodgeLayout.jsx";
import { Spinner, useLodgeUi } from "./Shared.jsx";
import { useUser } from "../../context/Usercontext.jsx";

/** Affiche `children` uniquement pour un utilisateur connecté, sinon invite à se connecter. */
export default function LodgeAuthGate({ children, message }) {
  const ui = useLodgeUi().common;
  const { isAuthenticated, isLoading } = useUser();
  const loc = useLocation();
  if (isLoading) return <LodgeLayout><Spinner label={ui.loading} /></LodgeLayout>;
  if (!isAuthenticated) {
    const redirectTo = loc.pathname + loc.search;
    return (
      <LodgeLayout width="max-w-5xl">
        <SignInCard photo="stay" message={message || ui.signInRequired} redirectTo={redirectTo} />
      </LodgeLayout>
    );
  }
  return children;
}
