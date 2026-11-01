"use client";

import { useParams } from "next/navigation";
import { PageProvisoire } from "./PageProvisoire";

// En attendant la vraie fiche : affiche seulement le matricule de l'URL.
export function FicheCollaborateurProvisoire() {
  const { matricule } = useParams<{ matricule: string }>();
  return <PageProvisoire titre={`Collaborateur ${decodeURIComponent(matricule)}`} />;
}
