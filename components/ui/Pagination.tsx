import { ChevronLeft, ChevronRight } from "lucide-react";
import { formaterNombre } from "@/lib/format";

export const TAILLES_PAGE = [10, 25, 50] as const;

interface ProprietesPagination {
  pageIndex: number;
  nombrePages: number;
  taillePage: number;
  totalLignes: number;
  changerTaillePage: (taille: number) => void;
  pagePrecedente: () => void;
  pageSuivante: () => void;
}

const STYLE_BOUTON_PAGE =
  "rounded-lg border border-bordure p-1.5 text-texte hover:bg-primaire-doux focus-visible:outline-2 focus-visible:outline-primaire disabled:cursor-not-allowed disabled:opacity-40";

export function Pagination({
  pageIndex,
  nombrePages,
  taillePage,
  totalLignes,
  changerTaillePage,
  pagePrecedente,
  pageSuivante,
}: ProprietesPagination) {
  const premiere = totalLignes === 0 ? 0 : pageIndex * taillePage + 1;
  const derniere = Math.min((pageIndex + 1) * taillePage, totalLignes);

  return (
    <div className="flex flex-col gap-3 text-sm text-texte-secondaire sm:flex-row sm:items-center sm:justify-between">
      <label className="flex items-center gap-2">
        Lignes par page
        <select
          value={taillePage}
          onChange={(evenement) => changerTaillePage(Number(evenement.target.value))}
          className="rounded-lg border border-bordure bg-surface px-2 py-1 text-texte focus:outline-2 focus:outline-primaire/30"
        >
          {TAILLES_PAGE.map((taille) => (
            <option key={taille} value={taille}>
              {taille}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          {formaterNombre(premiere)}–{formaterNombre(derniere)} sur {formaterNombre(totalLignes)}
        </span>
        <button
          type="button"
          onClick={pagePrecedente}
          disabled={pageIndex === 0}
          aria-label="Page précédente"
          className={STYLE_BOUTON_PAGE}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={pageSuivante}
          disabled={pageIndex >= nombrePages - 1}
          aria-label="Page suivante"
          className={STYLE_BOUTON_PAGE}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
