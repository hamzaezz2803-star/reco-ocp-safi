import { formaterJourLong, formaterMontant } from "@/lib/format";

export interface PointGraphique {
  jour: string;
  credits: number;
  debits: number;
  nombreCredits: number;
  nombreDebits: number;
}

function LigneDetail({ couleur, libelle, nombre, montant }: { couleur: string; libelle: string; nombre: number; montant: number }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="size-2.5 rounded-sm" style={{ backgroundColor: couleur }} />
      <span className="text-texte-secondaire">
        {libelle} ({nombre})
      </span>
      <span className="ml-auto pl-4 font-medium tabular-nums text-texte">{formaterMontant(montant)}</span>
    </div>
  );
}

// Détail d'une journée au survol d'une barre du graphique.
export function InfobulleJour({ actif, point }: { actif?: boolean; point?: PointGraphique }) {
  if (!actif || !point) return null;

  return (
    <div className="flex min-w-56 flex-col gap-1.5 rounded-lg border border-bordure bg-surface px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-texte first-letter:uppercase">{formaterJourLong(point.jour)}</p>
      <LigneDetail
        couleur="var(--graphique-credit)"
        libelle="Rechargements"
        nombre={point.nombreCredits}
        montant={point.credits}
      />
      <LigneDetail couleur="var(--graphique-debit)" libelle="Débits" nombre={point.nombreDebits} montant={point.debits} />
    </div>
  );
}
