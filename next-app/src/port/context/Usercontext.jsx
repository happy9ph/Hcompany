"use client";
// Phase 1 : aucune session. Le fournisseur Utilisateur réel arrive avec la phase correspondante.
const NONE = { user: null, token: null, isAuthenticated: false, isLoading: false, signOut: () => {}, withAuth: async () => { throw new Error("Aucune session dans cette phase."); } };
export const UserProvider = ({ children }) => children;
export const useUser = () => NONE;
