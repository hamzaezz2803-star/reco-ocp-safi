"use client";

import { createContext, useContext } from "react";
import type { Session } from "@/types";

export const ContexteSession = createContext<Session | null>(null);
export const ContexteMiseAJourSession = createContext<((session: Session) => void) | null>(null);

// Session déjà vérifiée par ProtectionPage : les pages protégées la lisent sans rappeler l'API.
export function useSessionCourante(): Session {
  const session = useContext(ContexteSession);
  if (session === null) {
    throw new Error("useSessionCourante doit être utilisé à l'intérieur de ProtectionPage.");
  }
  return session;
}

// Après une modification du profil : en-tête, barre latérale et pages affichent aussitôt le nouveau nom.
export function useMiseAJourSession(): (session: Session) => void {
  const mettreAJour = useContext(ContexteMiseAJourSession);
  if (mettreAJour === null) {
    throw new Error("useMiseAJourSession doit être utilisé à l'intérieur de ProtectionPage.");
  }
  return mettreAJour;
}
