"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ReceiptText } from "lucide-react";
import type { TransactionDetaillee } from "@/types";
import { formaterDateHeure, formaterMontant, libelleSource } from "@/lib/format";
import { BadgeTypeTransaction } from "@/components/admin/BadgeTypeTransaction";
import { Carte } from "@/components/ui/Carte";
import { EtatVide } from "@/components/ui/EtatVide";
import { Squelette } from "@/components/ui/Squelette";

const COLONNES = ["Date", "Matricule", "Nom", "Type", "Montant", "Source"];
const LIGNES_SQUELETTE = 5;

function cheminCollaborateur(matricule: string): string {
  return `/admin/collaborateurs/${encodeURIComponent(matricule)}`;
}

function LienVoirTout() {
  return (
    <Link
      href="/admin/transactions"
      className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-primaire hover:underline focus-visible:outline-2 focus-visible:outline-primaire"
    >
      Voir tout
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

function LignesSquelette() {
  return Array.from({ length: LIGNES_SQUELETTE }, (_, index) => (
    <tr key={index} className="border-t border-bordure">
      {COLONNES.map((colonne) => (
        <td key={colonne} className="px-3 py-3">
          <Squelette className="h-4 w-full max-w-28" />
        </td>
      ))}
    </tr>
  ));
}

interface ProprietesDernieresTransactions {
  transactions: TransactionDetaillee[];
  chargement: boolean;
}

export function DernieresTransactions({ transactions, chargement }: ProprietesDernieresTransactions) {
  const router = useRouter();

  if (!chargement && transactions.length === 0) {
    return (
      <Carte titre="Dernières transactions" action={<LienVoirTout />}>
        <EtatVide icone={ReceiptText} message="Aucune transaction pour le moment. Les rechargements RECO et les débits apparaîtront ici." />
      </Carte>
    );
  }

  return (
    <Carte titre="Dernières transactions" action={<LienVoirTout />}>
      {/* Défilement horizontal sur mobile plutôt qu'un tableau écrasé. */}
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="text-xs font-medium text-texte-secondaire">
            <tr>
              {COLONNES.map((colonne) => (
                <th key={colonne} scope="col" className={`px-3 py-2 font-medium ${colonne === "Montant" ? "text-right" : ""}`}>
                  {colonne}
                </th>
              ))}
            </tr>
          </thead>
          <tbody aria-busy={chargement}>
            {chargement ? (
              <LignesSquelette />
            ) : (
              transactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  onClick={() => router.push(cheminCollaborateur(transaction.matricule))}
                  className="cursor-pointer border-t border-bordure transition-colors hover:bg-primaire-doux/60"
                >
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-texte-secondaire">
                    {formaterDateHeure(transaction.date)}
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    {/* Lien réel pour la navigation au clavier ; le clic sur la ligne fait la même chose. */}
                    <Link
                      href={cheminCollaborateur(transaction.matricule)}
                      onClick={(evenement) => evenement.stopPropagation()}
                      className="font-medium text-texte hover:underline focus-visible:outline-2 focus-visible:outline-primaire"
                    >
                      {transaction.matricule}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-texte">{transaction.nomCollaborateur}</td>
                  <td className="px-3 py-3">
                    <BadgeTypeTransaction type={transaction.type} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-texte">
                    {formaterMontant(transaction.montant)}
                  </td>
                  <td className="px-3 py-3 text-texte-secondaire">{libelleSource(transaction.source)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Carte>
  );
}
