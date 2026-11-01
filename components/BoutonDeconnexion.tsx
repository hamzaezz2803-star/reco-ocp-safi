"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/api";
import { CHEMIN_CONNEXION } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";

export function BoutonDeconnexion() {
  const router = useRouter();
  const [chargement, setChargement] = useState(false);

  async function deconnecter() {
    setChargement(true);
    await logout();
    router.replace(CHEMIN_CONNEXION);
  }

  return (
    <Bouton variante="secondaire" chargement={chargement} onClick={deconnecter}>
      {!chargement && <LogOut className="size-4" aria-hidden />}
      Déconnexion
    </Bouton>
  );
}
