"use client";

import type { ReactNode } from "react";
import { useSessionCourante } from "@/components/protection/ContexteSession";

// Carte d'accueil provisoire, en attendant les vrais écrans.
export function CarteBienvenue({ titre, children }: { titre: string; children?: ReactNode }) {
  const { nom } = useSessionCourante();

  return (
    <section className="rounded-xl border border-bordure bg-surface p-6">
      <p className="text-sm font-medium text-primaire">{titre}</p>
      <h2 className="mt-1 text-2xl font-semibold text-texte">Bienvenue, {nom}</h2>
      {children && <div className="mt-3 text-sm text-texte-secondaire">{children}</div>}
    </section>
  );
}
