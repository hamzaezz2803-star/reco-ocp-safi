"use client";

import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { BoutonDeconnexion } from "./BoutonDeconnexion";
import { CarteBienvenue } from "./CarteBienvenue";

// Page d'attente de l'espace collaborateur, utilisée pour tester la connexion.
export function BienvenueProvisoire({ titre, children }: { titre: string; children?: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <BoutonDeconnexion />
      </header>
      <div className="mt-10">
        <CarteBienvenue titre={titre}>{children}</CarteBienvenue>
      </div>
    </main>
  );
}
