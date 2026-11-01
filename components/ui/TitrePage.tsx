import type { ReactNode } from "react";

// Titre principal d'une page de l'espace collaborateur (dans l'admin, l'en-tête porte le titre).
export function TitrePage({ children }: { children: ReactNode }) {
  return <h1 className="text-2xl font-semibold text-texte">{children}</h1>;
}
