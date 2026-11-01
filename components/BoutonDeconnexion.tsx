"use client";

import { LogOut } from "lucide-react";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { Bouton } from "@/components/ui/Bouton";

export function BoutonDeconnexion() {
  const { deconnecter, enCours } = useDeconnexion();

  return (
    <Bouton variante="secondaire" chargement={enCours} onClick={deconnecter}>
      {!enCours && <LogOut className="size-4" aria-hidden />}
      Déconnexion
    </Bouton>
  );
}
