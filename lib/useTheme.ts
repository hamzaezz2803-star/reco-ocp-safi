"use client";

import { useSyncExternalStore } from "react";
import { appliquerTheme, lireThemeActif, surveillerTheme, type Theme } from "./theme";

// Côté serveur le thème est inconnu : on suppose le clair, corrigé dès l'hydratation.
function themeServeur(): Theme {
  return "clair";
}

// Thème courant, partagé par tous les composants : un changement est vu partout.
export function useTheme() {
  const theme = useSyncExternalStore(surveillerTheme, lireThemeActif, themeServeur);
  const basculerTheme = () => appliquerTheme(theme === "sombre" ? "clair" : "sombre");
  return { theme, basculerTheme };
}
