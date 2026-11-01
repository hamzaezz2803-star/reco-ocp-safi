"use client";

import { useEffect, useState } from "react";
import type { CollaborateurPublic, RoleAdmin } from "@/types";
import { getCollaborateurs } from "@/lib/api";
import { contientTexte } from "@/lib/recherche";
import { liensVisibles, type LienAdmin } from "@/components/admin/liens-admin";

const MAX_COLLABORATEURS = 8;

export type ResultatRecherche =
  | { type: "page"; id: string; lien: LienAdmin }
  | { type: "collaborateur"; id: string; collaborateur: CollaborateurPublic };

// Pages du menu et collaborateurs correspondant à la saisie. Les collaborateurs sont
// rechargés à chaque ouverture, pour refléter les ajouts et modifications récents.
export function useResultatsRecherche(ouverte: boolean, saisie: string, role: RoleAdmin | undefined) {
  const [collaborateurs, setCollaborateurs] = useState<CollaborateurPublic[] | null>(null);

  useEffect(() => {
    if (!ouverte) return;
    let annule = false;
    getCollaborateurs()
      .then((liste) => !annule && setCollaborateurs(liste))
      .catch(() => !annule && setCollaborateurs([]));
    return () => {
      annule = true;
    };
  }, [ouverte]);

  const pages: ResultatRecherche[] = liensVisibles(role)
    .filter((lien) => contientTexte([lien.libelle], saisie))
    .map((lien) => ({ type: "page", id: `page-${lien.href}`, lien }));

  // Sans saisie, seules les pages sont proposées : la liste complète des collaborateurs serait trop longue.
  const personnes: ResultatRecherche[] =
    saisie.trim() === ""
      ? []
      : (collaborateurs ?? [])
          .filter((c) => contientTexte([c.matricule, c.nom, c.prenom, `${c.prenom} ${c.nom}`], saisie))
          .slice(0, MAX_COLLABORATEURS)
          .map((collaborateur) => ({ type: "collaborateur", id: `collaborateur-${collaborateur.matricule}`, collaborateur }));

  return { resultats: [...personnes, ...pages], chargement: collaborateurs === null };
}
