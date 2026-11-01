"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { logout } from "@/lib/api";
import { CHEMIN_CONNEXION } from "@/lib/navigation";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { Bouton } from "@/components/ui/Bouton";
import { Modale } from "@/components/ui/Modale";
import { useInactivite } from "./useInactivite";

// Paramètre lu par la page de connexion pour expliquer la déconnexion.
export const RAISON_INACTIVITE = "inactivite";

// Avertit avant de fermer une session restée sans activité, puis déconnecte.
export function DeconnexionAutomatique() {
  const router = useRouter();
  const { deconnecter, enCours } = useDeconnexion();

  const expirer = useCallback(async () => {
    await logout();
    router.replace(`${CHEMIN_CONNEXION}?raison=${RAISON_INACTIVITE}`);
  }, [router]);

  const { secondesRestantes, resterConnecte } = useInactivite(expirer);
  if (secondesRestantes === null) return null;

  return (
    <Modale
      ouverte
      titre="Session bientôt expirée"
      // Échap ou la croix valent « Rester connecté » : fermer l'avertissement prolonge la session.
      fermer={resterConnecte}
      pied={
        <>
          <Bouton variante="secondaire" onClick={deconnecter} chargement={enCours}>
            Se déconnecter
          </Bouton>
          <Bouton onClick={resterConnecte}>Rester connecté</Bouton>
        </>
      }
    >
      <div className="flex items-start gap-3 text-sm text-texte">
        <Clock className="mt-0.5 size-5 shrink-0 text-avertissement" aria-hidden />
        <p role="timer" aria-live="polite">
          Sans activité de votre part, vous allez être déconnecté dans{" "}
          <strong className="tabular-nums">{secondesRestantes} secondes</strong>, pour protéger votre compte.
        </p>
      </div>
    </Modale>
  );
}
