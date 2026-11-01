// Thème clair/sombre : porté par l'attribut data-theme de <html>, choix conservé dans localStorage.
export type Theme = "clair" | "sombre";

const CLE_THEME = "reco-solde:theme";

// Exécuté avant l'affichage (voir app/layout.tsx) pour éviter un flash du mauvais thème.
// Sans choix enregistré, on suit la préférence du système.
export const SCRIPT_THEME_INITIAL = `(function(){var t;try{t=localStorage.getItem("${CLE_THEME}")}catch(e){}if(t!=="clair"&&t!=="sombre"){t=matchMedia("(prefers-color-scheme: dark)").matches?"sombre":"clair"}document.documentElement.dataset.theme=t})()`;

export function lireThemeActif(): Theme {
  return document.documentElement.dataset.theme === "sombre" ? "sombre" : "clair";
}

export function appliquerTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch {
    // Stockage indisponible : le thème s'applique quand même pour la session en cours.
  }
}

// Prévient l'abonné à chaque changement de thème, quel que soit le composant qui l'a déclenché.
export function surveillerTheme(rappel: () => void): () => void {
  const observateur = new MutationObserver(rappel);
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observateur.disconnect();
}
