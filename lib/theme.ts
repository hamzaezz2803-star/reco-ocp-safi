// Thème clair/sombre : porté par la classe "dark" de <html>, choix conservé dans localStorage.
export type Theme = "clair" | "sombre";

const CLE_THEME = "reco-solde:theme";

// Exécuté dans le <head> avant l'affichage (voir app/layout.tsx) pour éviter un flash du mauvais thème.
// Sans choix enregistré, on suit la préférence du système.
export const SCRIPT_THEME_INITIAL = `(function(){var t;try{t=localStorage.getItem("${CLE_THEME}")}catch(e){}var sombre=t==="sombre"||(t!=="clair"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",sombre)})()`;

export function lireThemeActif(): Theme {
  return document.documentElement.classList.contains("dark") ? "sombre" : "clair";
}

export function appliquerTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "sombre");
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch {
    // Stockage indisponible : le thème s'applique quand même pour la session en cours.
  }
}

// Prévient l'abonné à chaque changement de classe sur <html>, quel que soit le composant à l'origine.
export function surveillerTheme(rappel: () => void): () => void {
  const observateur = new MutationObserver(rappel);
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observateur.disconnect();
}
