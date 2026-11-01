"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Session, TypeSession } from "@/types";
import { getSession } from "@/lib/api";
import { CHEMIN_CONNEXION } from "@/lib/navigation";
import { EcranChargement } from "@/components/ui/EcranChargement";
import { ContexteMiseAJourSession, ContexteSession } from "./ContexteSession";
import { DeconnexionAutomatique } from "./DeconnexionAutomatique";

interface ProprietesProtectionPage {
  typeSession: TypeSession;
  children: ReactNode;
}

// N'affiche le contenu qu'à une session du type attendu, sinon renvoie vers /login.
// Protection côté navigateur pour la démo : le backend devra refaire ce contrôle.
export function ProtectionPage({ typeSession, children }: ProprietesProtectionPage) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let annule = false;
    getSession().then((sessionCourante) => {
      if (annule) return;
      if (sessionCourante?.type === typeSession) setSession(sessionCourante);
      else router.replace(CHEMIN_CONNEXION);
    });
    return () => {
      annule = true;
    };
  }, [router, typeSession]);

  if (session === null) return <EcranChargement message="Vérification de votre session..." />;
  return (
    <ContexteMiseAJourSession value={setSession}>
      <ContexteSession value={session}>
        {children}
        <DeconnexionAutomatique />
      </ContexteSession>
    </ContexteMiseAJourSession>
  );
}
