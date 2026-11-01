import { FicheCollaborateur } from "@/components/admin/fiche-collaborateur/FicheCollaborateur";

// Rendu seulement après vérification de la session dans le navigateur :
// Next.js ne peut pas valider la navigation instantanée de ce segment.
export const instant = false;

export default function Page() {
  return <FicheCollaborateur />;
}
