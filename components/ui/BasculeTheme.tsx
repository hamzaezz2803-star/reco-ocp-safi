"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { appliquerTheme, lireThemeActif, surveillerTheme, type Theme } from "@/lib/theme";

// Côté serveur le thème est inconnu : on suppose le clair, corrigé dès l'hydratation.
function themeServeur(): Theme {
  return "clair";
}

export function BasculeTheme() {
  const theme = useSyncExternalStore(surveillerTheme, lireThemeActif, themeServeur);
  const prochain: Theme = theme === "sombre" ? "clair" : "sombre";
  const libelle = prochain === "sombre" ? "Activer le thème sombre" : "Activer le thème clair";
  const Icone = theme === "sombre" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => appliquerTheme(prochain)}
      aria-label={libelle}
      title={libelle}
      className="rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
    >
      <Icone className="size-5" aria-hidden />
    </button>
  );
}
