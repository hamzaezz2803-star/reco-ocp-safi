// Thème clair/sombre : porté par la classe "dark" de <html>, choix conservé dans localStorage.
// Sans choix enregistré, l'application suit le thème du système.
export type Theme = "clair" | "sombre";
export type PreferenceTheme = Theme | "systeme";

const CLE_THEME = "reco-solde:theme";
const REQUETE_SOMBRE = "(prefers-color-scheme: dark)";

// Exécuté dans le <head> avant l'affichage (voir app/layout.tsx) pour éviter un flash du mauvais thème.
export const SCRIPT_THEME_INITIAL = `(function(){var t;try{t=localStorage.getItem("${CLE_THEME}")}catch(e){}var sombre=t==="sombre"||(t!=="clair"&&matchMedia("${REQUETE_SOMBRE}").matches);document.documentElement.classList.toggle("dark",sombre)})()`;

// Prévenus quand la préférence change (elle ne laisse pas de trace sur <html> si elle vaut « systeme »).
const abonnesPreference = new Set<() => void>();

export function lireThemeActif(): Theme {
  return document.documentElement.classList.contains("dark") ? "sombre" : "clair";
}

export function lirePreference(): PreferenceTheme {
  try {
    const valeur = localStorage.getItem(CLE_THEME);
    return valeur === "clair" || valeur === "sombre" ? valeur : "systeme";
  } catch {
    return "systeme";
  }
}

function themeSysteme(): Theme {
  return matchMedia(REQUETE_SOMBRE).matches ? "sombre" : "clair";
}

export function appliquerPreference(preference: PreferenceTheme): void {
  const theme = preference === "systeme" ? themeSysteme() : preference;
  document.documentElement.classList.toggle("dark", theme === "sombre");
  try {
    if (preference === "systeme") localStorage.removeItem(CLE_THEME);
    else localStorage.setItem(CLE_THEME, preference);
  } catch {
    // Stockage indisponible : le thème s'applique quand même pour la session en cours.
  }
  abonnesPreference.forEach((rappel) => rappel());
}

// Prévient l'abonné à chaque changement de thème, de préférence, ou du thème du système
// (appliqué seulement si l'utilisateur a choisi de le suivre).
export function surveillerTheme(rappel: () => void): () => void {
  const observateur = new MutationObserver(rappel);
  observateur.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const systeme = matchMedia(REQUETE_SOMBRE);
  const surChangementSysteme = () => {
    if (lirePreference() === "systeme") appliquerPreference("systeme");
  };
  systeme.addEventListener("change", surChangementSysteme);
  abonnesPreference.add(rappel);
  return () => {
    observateur.disconnect();
    systeme.removeEventListener("change", surChangementSysteme);
    abonnesPreference.delete(rappel);
  };
}
