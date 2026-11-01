"use client";

import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { BoutonDeconnexion } from "./BoutonDeconnexion";

// Page d'attente utilisée pour tester la connexion, en attendant les vrais écrans.
export function BienvenueProvisoire({ titre, children }: { titre: string; children?: ReactNode }) {
  const { nom } = useSessionCourante();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <BoutonDeconnexion />
      </header>
      <section className="mt-10 rounded-xl border border-bordure bg-surface p-6">
        <p className="text-sm font-medium text-primaire">{titre}</p>
        <h1 className="mt-1 text-2xl font-semibold text-texte">Bienvenue, {nom}</h1>
        {children && <div className="mt-3 text-sm text-texte-secondaire">{children}</div>}
      </section>
    </main>
  );
}
