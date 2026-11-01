import { Search } from "lucide-react";

interface ProprietesChampRecherche {
  id: string;
  // Libellé lu par les lecteurs d'écran (le champ n'a pas de libellé visible).
  libelle: string;
  placeholder: string;
  valeur: string;
  changer: (valeur: string) => void;
}

// Champ de recherche des listes : loupe à gauche, filtrage à chaque frappe.
export function ChampRecherche({ id, libelle, placeholder, valeur, changer }: ProprietesChampRecherche) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {libelle}
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texte-secondaire" aria-hidden />
      <input
        id={id}
        type="search"
        value={valeur}
        onChange={(evenement) => changer(evenement.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-bordure bg-surface py-2.5 pl-9 pr-3 text-base text-texte placeholder:text-texte-secondaire focus:border-primaire focus:outline-2 focus:outline-primaire/30"
      />
    </div>
  );
}
