import { Check, Circle } from "lucide-react";
import type { RegleVerifiee } from "@/lib/mot-de-passe";

// Chaque règle passe au vert avec une coche dès qu'elle est respectée (jamais la couleur seule).
export function ListeReglesMotDePasse({ id, regles }: { id: string; regles: RegleVerifiee[] }) {
  return (
    <ul id={id} className="flex flex-col gap-1 text-sm" aria-label="Règles du mot de passe">
      {regles.map(({ libelle, respectee }) => (
        <li key={libelle} className={`flex items-center gap-2 ${respectee ? "text-primaire" : "text-texte-secondaire"}`}>
          {respectee ? <Check className="size-4 shrink-0" aria-hidden /> : <Circle className="size-4 shrink-0" aria-hidden />}
          <span>
            {libelle}
            <span className="sr-only">{respectee ? " : respectée" : " : non respectée"}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
