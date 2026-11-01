"use client";

import Link from "next/link";
import { LogOut, Moon, Sun, UserRound } from "lucide-react";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { useTheme } from "@/lib/useTheme";

const STYLE_ELEMENT =
  "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-texte hover:bg-primaire-doux focus-visible:outline-2 focus-visible:outline-primaire disabled:opacity-60";

interface ProprietesMenuProfil {
  // Barre réduite : le menu s'ouvre à droite de l'avatar plutôt qu'au-dessus.
  reduite: boolean;
  fermer: () => void;
}

export function MenuProfil({ reduite, fermer }: ProprietesMenuProfil) {
  const { theme, basculerTheme } = useTheme();
  const { deconnecter, enCours } = useDeconnexion();
  const IconeTheme = theme === "sombre" ? Sun : Moon;
  const position = reduite
    ? "bottom-full left-3 right-3 mb-2 md:bottom-3 md:left-full md:right-auto md:mb-0 md:ml-2 md:w-56"
    : "bottom-full left-3 right-3 mb-2";

  return (
    <div
      role="menu"
      aria-label="Menu du compte"
      className={`absolute z-50 flex flex-col gap-0.5 rounded-lg border border-bordure bg-surface p-1.5 shadow-lg ${position}`}
    >
      <Link href="/admin/parametres" role="menuitem" onClick={fermer} className={STYLE_ELEMENT}>
        <UserRound className="size-4 text-texte-secondaire" aria-hidden />
        Mon profil
      </Link>
      <button type="button" role="menuitem" onClick={basculerTheme} className={STYLE_ELEMENT}>
        <IconeTheme className="size-4 text-texte-secondaire" aria-hidden />
        {theme === "sombre" ? "Thème clair" : "Thème sombre"}
      </button>
      <div className="my-1 border-t border-bordure" />
      <button type="button" role="menuitem" onClick={deconnecter} disabled={enCours} className={STYLE_ELEMENT}>
        <LogOut className="size-4 text-texte-secondaire" aria-hidden />
        {enCours ? "Déconnexion..." : "Déconnexion"}
      </button>
    </div>
  );
}
