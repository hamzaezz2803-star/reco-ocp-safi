import type { InputHTMLAttributes, ReactNode } from "react";

interface ProprietesChampTexte extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  libelle: string;
  // Élément affiché à droite dans le champ (ex. bouton afficher/masquer).
  accessoire?: ReactNode;
  // Message affiché sous le champ et annoncé par les lecteurs d'écran.
  erreur?: string;
}

export const STYLE_CHAMP =
  "w-full rounded-lg border bg-surface px-3 py-2.5 text-base text-texte placeholder:text-texte-secondaire focus:outline-2 disabled:opacity-60";

export function styleBordure(erreur: string | undefined): string {
  return erreur ? "border-erreur focus:outline-erreur/30" : "border-bordure focus:border-primaire focus:outline-primaire/30";
}

export function MessageChamp({ id, erreur }: { id: string; erreur?: string }) {
  if (!erreur) return null;
  return (
    <p id={id} className="text-sm text-erreur">
      {erreur}
    </p>
  );
}

export function ChampTexte({ id, libelle, accessoire, erreur, className = "", ...autres }: ProprietesChampTexte) {
  const idErreur = `${id}-erreur`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texte">
        {libelle}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? idErreur : undefined}
          className={`${STYLE_CHAMP} ${styleBordure(erreur)} ${accessoire ? "pr-11" : ""} ${className}`}
          {...autres}
        />
        {accessoire && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{accessoire}</div>}
      </div>
      <MessageChamp id={idErreur} erreur={erreur} />
    </div>
  );
}
