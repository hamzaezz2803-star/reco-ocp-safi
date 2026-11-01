import { ArrowDownLeft, ShoppingBag } from "lucide-react";
import type { Transaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { formaterDateHeure, formaterHeure, formaterJourLong, formaterMontant, libelleOperation } from "@/lib/format";
import { Squelette } from "@/components/ui/Squelette";

// Seuls le libellé, la date et le montant sont montrés : ni source technique ni référence interne.
function Operation({ operation, heureSeule }: { operation: Transaction; heureSeule: boolean }) {
  const estRechargement = operation.type === "CREDIT";
  const Icone = estRechargement ? ArrowDownLeft : ShoppingBag;
  const quand = heureSeule ? formaterHeure(new Date(operation.date)) : formaterDateHeure(operation.date);

  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
          estRechargement ? "bg-primaire-doux text-primaire" : "bg-erreur-fond text-erreur"
        }`}
      >
        <Icone className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-texte">{operation.libelle}</p>
        <p className="text-xs text-texte-secondaire">
          {libelleOperation(operation.type)} · {quand}
        </p>
      </div>
      {/* Signe + / − en plus de la couleur : le sens se lit sans distinguer le vert du rouge. */}
      <p className={`whitespace-nowrap text-sm font-semibold tabular-nums ${estRechargement ? "text-primaire" : "text-erreur"}`}>
        {estRechargement ? "+" : "−"} {formaterMontant(operation.montant)}
      </p>
    </li>
  );
}

function libelleJour(jour: string, aujourdHui: string, hier: string): string {
  if (jour === aujourdHui) return "Aujourd'hui";
  if (jour === hier) return "Hier";
  return formaterJourLong(jour);
}

// Regroupe des opérations déjà triées (plus récentes d'abord) par jour local.
function grouperParJour(operations: Transaction[]): [string, Transaction[]][] {
  const groupes = new Map<string, Transaction[]>();
  for (const operation of operations) {
    const jour = cleJour(new Date(operation.date));
    groupes.set(jour, [...(groupes.get(jour) ?? []), operation]);
  }
  return [...groupes.entries()];
}

export function SqueletteOperations({ nombre }: { nombre: number }) {
  return (
    <ul aria-hidden className="divide-y divide-bordure">
      {Array.from({ length: nombre }, (_, index) => (
        <li key={index} className="flex items-center gap-3 py-3">
          <Squelette className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Squelette className="h-4 w-2/5" />
            <Squelette className="h-3 w-1/4" />
          </div>
          <Squelette className="h-4 w-20" />
        </li>
      ))}
    </ul>
  );
}

interface ProprietesListeOperations {
  operations: Transaction[];
  // Historique : sous-titres « Aujourd'hui », « Hier », puis la date.
  grouperParJour?: boolean;
}

export function ListeOperations({ operations, grouperParJour: grouper = false }: ProprietesListeOperations) {
  if (!grouper) {
    return (
      <ul className="divide-y divide-bordure">
        {operations.map((operation) => (
          <Operation key={operation.id} operation={operation} heureSeule={false} />
        ))}
      </ul>
    );
  }

  const aujourdHui = cleJour(new Date());
  const veille = new Date();
  veille.setDate(veille.getDate() - 1);
  const hier = cleJour(veille);

  return (
    <div className="flex flex-col gap-4">
      {grouperParJour(operations).map(([jour, operationsDuJour]) => (
        <section key={jour} aria-label={libelleJour(jour, aujourdHui, hier)}>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-texte-secondaire">
            {libelleJour(jour, aujourdHui, hier)}
          </h3>
          <ul className="divide-y divide-bordure">
            {operationsDuJour.map((operation) => (
              <Operation key={operation.id} operation={operation} heureSeule />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
