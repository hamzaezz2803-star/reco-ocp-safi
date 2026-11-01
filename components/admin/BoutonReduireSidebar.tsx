"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

interface ProprietesBoutonReduireSidebar {
  reduite: boolean;
  basculer: () => void;
}

// Visible uniquement sur grand écran : sur mobile, le menu burger prend le relais.
export function BoutonReduireSidebar({ reduite, basculer }: ProprietesBoutonReduireSidebar) {
  const libelle = reduite ? "Agrandir la barre latérale" : "Réduire la barre latérale";
  const Icone = reduite ? PanelLeftOpen : PanelLeftClose;

  return (
    <button
      type="button"
      onClick={basculer}
      aria-label={libelle}
      title={libelle}
      aria-expanded={!reduite}
      aria-controls="barre-laterale-admin"
      className="hidden rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire md:inline-flex"
    >
      <Icone className="size-5" aria-hidden />
    </button>
  );
}
