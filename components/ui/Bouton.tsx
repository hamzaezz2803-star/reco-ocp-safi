import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

type VarianteBouton = "primaire" | "secondaire" | "danger";

interface ProprietesBouton extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBouton;
  // Désactive le bouton et affiche un indicateur pendant une action en cours.
  chargement?: boolean;
}

const STYLES_VARIANTE: Record<VarianteBouton, string> = {
  primaire: "bg-primaire text-primaire-texte hover:bg-primaire-survol",
  secondaire: "border border-bordure bg-surface text-texte hover:bg-primaire-doux",
  // Texte couleur « surface » : blanc en clair, sombre en mode sombre, lisible sur les deux rouges.
  danger: "bg-erreur text-surface hover:opacity-90",
};

export function Bouton({
  variante = "primaire",
  chargement = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...autres
}: ProprietesBouton) {
  return (
    <button
      type={type}
      disabled={disabled || chargement}
      aria-busy={chargement}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaire disabled:cursor-not-allowed disabled:opacity-60 ${STYLES_VARIANTE[variante]} ${className}`}
      {...autres}
    >
      {chargement && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
      {children}
    </button>
  );
}
