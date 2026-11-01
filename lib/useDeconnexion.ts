"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";
import { CHEMIN_CONNEXION } from "@/lib/navigation";

// Logique commune à tous les boutons de déconnexion.
export function useDeconnexion() {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);

  async function deconnecter() {
    setEnCours(true);
    await logout();
    router.replace(CHEMIN_CONNEXION);
  }

  return { deconnecter, enCours };
}
