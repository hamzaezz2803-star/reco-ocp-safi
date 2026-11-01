"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { BoutonDeconnexion } from "@/components/BoutonDeconnexion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { libelleRole, titrePage } from "./liens-admin";
import { RechercheRapide } from "./recherche-rapide/RechercheRapide";

interface ProprietesEnTete {
  menuOuvert: boolean;
  ouvrirMenu: () => void;
}

export function EnTete({ menuOuvert, ouvrirMenu }: ProprietesEnTete) {
  const chemin = usePathname();
  const { nom, role } = useSessionCourante();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-bordure bg-surface px-4 md:px-6">
      <button
        type="button"
        onClick={ouvrirMenu}
        aria-label="Ouvrir le menu"
        aria-expanded={menuOuvert}
        aria-controls="barre-laterale-admin"
        className="rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux md:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-texte">{titrePage(chemin)}</h1>

      <div className="hidden text-right leading-tight sm:block">
        <p className="text-sm font-medium text-texte">{nom}</p>
        <p className="text-xs text-texte-secondaire">{libelleRole(role)}</p>
      </div>
      <RechercheRapide />
      <ThemeToggle />
      <BoutonDeconnexion />
    </header>
  );
}
