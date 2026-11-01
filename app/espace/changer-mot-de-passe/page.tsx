import Link from "next/link";
import { BienvenueProvisoire } from "@/components/BienvenueProvisoire";

// Rendu seulement après vérification de la session dans le navigateur :
// Next.js ne peut pas valider la navigation instantanée de ce segment.
export const instant = false;

export default function Page() {
  return (
    <BienvenueProvisoire titre="Changement de mot de passe">
      <p>Votre mot de passe actuel est provisoire. Le formulaire de changement arrive dans une prochaine étape.</p>
      <Link href="/espace" className="mt-3 inline-block font-medium text-primaire underline-offset-4 hover:underline">
        Continuer vers mon espace
      </Link>
    </BienvenueProvisoire>
  );
}
