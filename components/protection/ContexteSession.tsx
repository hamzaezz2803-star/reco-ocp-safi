"use client";

import { createContext, useContext } from "react";
import type { Session } from "@/types";

export const ContexteSession = createContext<Session | null>(null);

// Session déjà vérifiée par ProtectionPage : les pages protégées la lisent sans rappeler l'API.
export function useSessionCourante(): Session {
  const session = useContext(ContexteSession);
  if (session === null) {
    throw new Error("useSessionCourante doit être utilisé à l'intérieur de ProtectionPage.");
  }
  return session;
}
