"use client";

import { useSyncExternalStore } from "react";
import { appliquerPreference, lirePreference, lireThemeActif, surveillerTheme, type PreferenceTheme, type Theme } from "./theme";

// Côté serveur le thème est inconnu : valeurs par défaut, corrigées dès l'hydratation.
const themeServeur = (): Theme => "clair";
const preferenceServeur = (): PreferenceTheme => "systeme";

// Thème courant et préférence choisie, partagés par tous les composants : un changement est vu partout.
export function useTheme() {
  const theme = useSyncExternalStore(surveillerTheme, lireThemeActif, themeServeur);
  const preference = useSyncExternalStore(surveillerTheme, lirePreference, preferenceServeur);
  // Le bouton de bascule fixe un choix explicite (clair ou sombre), qui remplace « système ».
  const basculerTheme = () => appliquerPreference(theme === "sombre" ? "clair" : "sombre");
  return { theme, preference, basculerTheme, definirPreference: appliquerPreference };
}
