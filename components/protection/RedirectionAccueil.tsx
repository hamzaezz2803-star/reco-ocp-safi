"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/api";
import { CHEMIN_CONNEXION, cheminAccueil } from "@/lib/navigation";
import { EcranChargement } from "@/components/ui/EcranChargement";

// Racine du site : envoie vers l'espace de la session en cours, ou vers la connexion.
export function RedirectionAccueil() {
  const router = useRouter();

  useEffect(() => {
    let annule = false;
    getSession().then((session) => {
      if (!annule) router.replace(session ? cheminAccueil(session) : CHEMIN_CONNEXION);
    });
    return () => {
      annule = true;
    };
  }, [router]);

  return <EcranChargement message="Redirection..." />;
}
