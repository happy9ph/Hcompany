"use client";
// Contexte Utilisateur du port Next.
// - Build sans API (HC_API_LIVE ≠ "1", cas par défaut) : comportement de la Phase 1 inchangé, aucune session.
// - Build avec API : session réelle, partagée par tous les layouts (voir session.js), même API publique que Vite (useUser).
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { API_LIVE } from "@/port/lib/api.js";
import { useNavigate } from "@/port/router.jsx";
import * as S from "./session.js";

const NONE = { user: null, token: null, isAuthenticated: false, isLoading: false, signOut: () => {}, withAuth: async () => { throw new Error("Aucune session dans cette phase."); } };

function LiveProvider({ children }) {
  useEffect(() => { S.ensureRestored(); }, []);
  return children;
}
export const UserProvider = API_LIVE ? LiveProvider : ({ children }) => children;

function useLiveUser() {
  const s = useSyncExternalStore(S.subscribe, S.getSnapshot, S.getServerSnapshot);
  const navigate = useNavigate();
  const signOut = useCallback(async () => { await S.signOutSession(); navigate("/app", { replace: true }); }, [navigate]); // retour au new app (mode invité), comme Vite
  return useMemo(() => ({
    user: s.user, token: s.token, isAuthenticated: !!s.user, isLoading: s.status === "loading", error: null,
    signIn: S.signIn, signInPartner: S.signInPartner, signUp: S.signUp, signInWithOtp: S.signInWithOtp, resetPassword: S.resetPassword,
    completeOAuth: S.completeOAuth, adoptSession: S.adoptSession, signOut, withAuth: S.withAuth,
  }), [s, signOut]);
}
const useNoUser = () => NONE;
export const useUser = API_LIVE ? useLiveUser : useNoUser;
