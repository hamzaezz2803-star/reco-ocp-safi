import type { SelectHTMLAttributes } from "react";
import { MessageChamp, STYLE_CHAMP, styleBordure } from "./ChampTexte";

export interface OptionSelection {
  valeur: string;
  libelle: string;
}

interface ProprietesChampSelection extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  libelle: string;
  options: OptionSelection[];
  // Option vide en tête de liste (ex. « Choisir un service »).
  optionVide?: string;
  erreur?: string;
  // Libellé visible seulement pour les lecteurs d'écran (filtres compacts).
  libelleMasque?: boolean;
}

export function ChampSelection({
  id,
  libelle,
  options,
  optionVide,
  erreur,
  libelleMasque = false,
  className = "",
  ...autres
}: ProprietesChampSelection) {
  const idErreur = `${id}-erreur`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={libelleMasque ? "sr-only" : "text-sm font-medium text-texte"}>
        {libelle}
      </label>
      <select
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? idErreur : undefined}
        className={`${STYLE_CHAMP} ${styleBordure(erreur)} ${className}`}
        {...autres}
      >
        {optionVide !== undefined && <option value="">{optionVide}</option>}
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>
            {option.libelle}
          </option>
        ))}
      </select>
      <MessageChamp id={idErreur} erreur={erreur} />
    </div>
  );
}
