"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CHEMIN_CHANGER_MOT_DE_PASSE } from "@/lib/navigation";
import { EcranChargement } from "@/components/ui/EcranChargement";
import { useSessionCourante } from "./ContexteSession";

// À placer sous la ProtectionPage collaborateur : tant que le mot de passe provisoire n'a pas
// été changé, toute page de l'espace renvoie vers la page de changement.
export function ExigerMotDePasseChange({ children }: { children: ReactNode }) {
  const router = useRouter();
  const chemin = usePathname();
  const { doitChangerMotDePasse } = useSessionCourante();
  const bloque = doitChangerMotDePasse === true && chemin !== CHEMIN_CHANGER_MOT_DE_PASSE;

  useEffect(() => {
    if (bloque) router.replace(CHEMIN_CHANGER_MOT_DE_PASSE);
  }, [bloque, router]);

  if (bloque) return <EcranChargement message="Redirection vers le changement de mot de passe..." />;
  return children;
}
