import type { ReactNode } from "react";

interface ProprietesCarte {
  titre?: string;
  // Élément aligné à droite du titre (ex. lien « Voir tout »).
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

// Conteneur de section : fond, bordure et titre communs à tous les blocs des pages admin.
export function Carte({ titre, action, className = "", children }: ProprietesCarte) {
  return (
    <section className={`rounded-xl border border-bordure bg-surface p-4 sm:p-5 ${className}`}>
      {(titre || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {titre && <h2 className="text-base font-semibold text-texte">{titre}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
