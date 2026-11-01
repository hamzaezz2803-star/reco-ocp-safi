"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { RoleAdmin } from "@/types";
import { CHEMIN_ADMIN } from "@/lib/navigation";
import { EcranChargement } from "@/components/ui/EcranChargement";
import { useSessionCourante } from "./ContexteSession";

interface ProprietesExigerRole {
  role: RoleAdmin;
  // Où renvoyer un admin connecté qui n'a pas le rôle demandé.
  redirection?: string;
  children: ReactNode;
}

// À placer sous une ProtectionPage admin : restreint une section à un rôle précis.
export function ExigerRole({ role, redirection = CHEMIN_ADMIN, children }: ProprietesExigerRole) {
  const router = useRouter();
  const autorise = useSessionCourante().role === role;

  useEffect(() => {
    if (!autorise) router.replace(redirection);
  }, [autorise, redirection, router]);

  if (!autorise) return <EcranChargement message="Accès réservé, redirection..." />;
  return children;
}
