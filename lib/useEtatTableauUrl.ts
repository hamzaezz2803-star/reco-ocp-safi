"use client";

import { functionalUpdate, type PaginationState, type SortingState, type Updater } from "@tanstack/react-table";

// Tri, page (à partir de 1) et taille de page d'un tableau TanStack, lus et écrits dans les
// paramètres d'URL de la page (voir useParametresUrl). Format du tri : « nom » ou « -solde ».
export interface ParametresTableau {
  tri: string;
  page: string;
  taille: string;
}

const TAILLE_PAR_DEFAUT = 10;

function lireTri(tri: string): SortingState {
  return tri ? [{ id: tri.replace(/^-/, ""), desc: tri.startsWith("-") }] : [];
}

function ecrireTri(tri: SortingState): string {
  const premier = tri[0];
  return premier ? `${premier.desc ? "-" : ""}${premier.id}` : "";
}

// Options à passer à useTable. La page n'est pas remise à zéro automatiquement quand les
// données changent : au chargement, cela effacerait la page lue dans l'URL. Les filtres
// ramènent eux-mêmes à la page 1 (voir `avecPremierePage`).
export function etatTableauUrl(etat: ParametresTableau, modifier: (modification: Partial<ParametresTableau>) => void) {
  const sorting = lireTri(etat.tri);
  const pagination: PaginationState = {
    pageIndex: Math.max(0, (Number.parseInt(etat.page, 10) || 1) - 1),
    pageSize: Number.parseInt(etat.taille, 10) || TAILLE_PAR_DEFAUT,
  };

  return {
    state: { sorting, pagination },
    autoResetPageIndex: false,
    onSortingChange: (miseAJour: Updater<SortingState>) =>
      modifier({ tri: ecrireTri(functionalUpdate(miseAJour, sorting)), page: "1" }),
    onPaginationChange: (miseAJour: Updater<PaginationState>) => {
      const suivante = functionalUpdate(miseAJour, pagination);
      modifier({ page: String(suivante.pageIndex + 1), taille: String(suivante.pageSize) });
    },
  };
}

// Un changement de filtre ramène toujours à la première page.
export function avecPremierePage<T extends object>(modification: T): T & { page: string } {
  return { ...modification, page: "1" };
}
