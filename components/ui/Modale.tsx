"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ProprietesModale {
  ouverte: boolean;
  titre: string;
  fermer: () => void;
  children: ReactNode;
  // Boutons d'action affichés en bas de la fenêtre.
  pied?: ReactNode;
}

// Basée sur <dialog> : le navigateur gère le piège du focus, la touche Échap et le fond.
export function Modale({ ouverte, titre, fermer, children, pied }: ProprietesModale) {
  const dialogue = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialogue.current;
    if (!element) return;
    if (ouverte && !element.open) {
      element.showModal();
      // Focus sur le premier champ saisissable, sinon le navigateur garde son choix par défaut.
      element.querySelector<HTMLElement>("input:not([disabled]), select:not([disabled]), textarea:not([disabled])")?.focus();
    }
    if (!ouverte && element.open) element.close();
  }, [ouverte]);

  return (
    <dialog
      ref={dialogue}
      aria-labelledby="titre-modale"
      onClose={fermer}
      // Un clic sur le fond (hors du contenu) ferme la fenêtre.
      onClick={(evenement) => evenement.target === dialogue.current && fermer()}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-bordure bg-surface p-0 text-texte shadow-xl backdrop:bg-black/50"
    >
      {ouverte && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-bordure px-5 py-4">
            <h2 id="titre-modale" className="text-lg font-semibold">
              {titre}
            </h2>
            <button
              type="button"
              onClick={fermer}
              aria-label="Fermer"
              className="rounded-lg p-1.5 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
          {pied && <div className="flex justify-end gap-2 border-t border-bordure px-5 py-4">{pied}</div>}
        </div>
      )}
    </dialog>
  );
}
