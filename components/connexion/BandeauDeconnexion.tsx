"use client";

import { useSearchParams } from "next/navigation";
import { Clock } from "lucide-react";
import { DUREE_INACTIVITE_MS } from "@/lib/config";
import { RAISON_INACTIVITE } from "@/components/protection/DeconnexionAutomatique";

const MINUTES_INACTIVITE = Math.round(DUREE_INACTIVITE_MS / 60_000);

// Explique une déconnexion automatique (paramètre « raison » de l'URL de connexion).
// À placer dans un <Suspense> : la page de connexion est pré-rendue sans paramètres.
export function BandeauDeconnexion() {
  const raison = useSearchParams().get("raison");
  if (raison !== RAISON_INACTIVITE) return null;

  return (
    <div
      role="status"
      className="mt-6 flex items-start gap-2 rounded-lg border border-avertissement-bordure bg-avertissement-fond px-3 py-2.5 text-sm text-avertissement"
    >
      <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        Vous avez été déconnecté après {MINUTES_INACTIVITE} minutes d&apos;inactivité, pour protéger votre compte.
        Reconnectez-vous pour continuer.
      </p>
    </div>
  );
}
