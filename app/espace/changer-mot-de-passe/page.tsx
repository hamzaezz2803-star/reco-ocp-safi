import { PageChangerMotDePasse } from "@/components/espace/PageChangerMotDePasse";

// Rendu seulement après vérification de la session dans le navigateur :
// Next.js ne peut pas valider la navigation instantanée de ce segment.
export const instant = false;

export default function Page() {
  return <PageChangerMotDePasse />;
}
