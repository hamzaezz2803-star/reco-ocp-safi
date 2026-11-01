import type { InputHTMLAttributes, ReactNode } from "react";

interface ProprietesChampTexte extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  libelle: string;
  // Élément affiché à droite dans le champ (ex. bouton afficher/masquer).
  accessoire?: ReactNode;
}

export function ChampTexte({ id, libelle, accessoire, className = "", ...autres }: ProprietesChampTexte) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texte">
        {libelle}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full rounded-lg border border-bordure bg-surface px-3 py-2.5 text-base text-texte placeholder:text-texte-secondaire focus:border-primaire focus:outline-2 focus:outline-primaire/30 disabled:opacity-60 ${accessoire ? "pr-11" : ""} ${className}`}
          {...autres}
        />
        {accessoire && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{accessoire}</div>}
      </div>
    </div>
  );
}
