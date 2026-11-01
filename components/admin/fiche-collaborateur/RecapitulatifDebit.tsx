import type { CollaborateurPublic } from "@/types";
import { formaterMontant } from "@/lib/format";

interface ProprietesRecapitulatifDebit {
  collaborateur: CollaborateurPublic;
  montant: number;
  libelle: string;
  soldeAvant: number;
  // Présente une fois le débit enregistré.
  reference?: string;
}

function Ligne({ libelle, valeur, enAvant = false }: { libelle: string; valeur: string; enAvant?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${enAvant ? "font-semibold text-texte" : ""}`}>
      <dt className={enAvant ? "" : "text-texte-secondaire"}>{libelle}</dt>
      <dd className="text-right tabular-nums text-texte">{valeur}</dd>
    </div>
  );
}

export function RecapitulatifDebit({ collaborateur, montant, libelle, soldeAvant, reference }: ProprietesRecapitulatifDebit) {
  // Calcul en centimes pour un nouveau solde exact au centime.
  const nouveauSolde = (Math.round(soldeAvant * 100) - Math.round(montant * 100)) / 100;

  return (
    <dl className="divide-y divide-bordure text-sm">
      <Ligne libelle="Collaborateur" valeur={`${collaborateur.prenom} ${collaborateur.nom} (${collaborateur.matricule})`} />
      <Ligne libelle="Libellé" valeur={libelle} />
      {reference && <Ligne libelle="Référence" valeur={reference} />}
      <Ligne libelle="Solde avant" valeur={formaterMontant(soldeAvant)} />
      <Ligne libelle="Montant débité" valeur={`− ${formaterMontant(montant)}`} />
      <Ligne libelle="Nouveau solde" valeur={formaterMontant(nouveauSolde)} enAvant />
    </dl>
  );
}
