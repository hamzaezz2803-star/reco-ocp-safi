"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, UserCheck, Wallet } from "lucide-react";
import type { Statistiques, TransactionDetaillee } from "@/types";
import { getStats, getTransactions } from "@/lib/api";
import { formaterMontant, formaterNombre } from "@/lib/format";
import { messageErreur } from "@/lib/navigation";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { CarteIndicateur } from "./CarteIndicateur";
import { DernieresTransactions } from "./DernieresTransactions";
import { GraphiqueTransactions } from "./GraphiqueTransactions";

const NOMBRE_DERNIERES_TRANSACTIONS = 10;

interface DonneesTableauDeBord {
  statistiques: Statistiques;
  transactions: TransactionDetaillee[];
}

function libelleOperations(nombre: number): string {
  return `${formaterNombre(nombre)} opération${nombre > 1 ? "s" : ""}`;
}

export function TableauDeBord() {
  const [donnees, setDonnees] = useState<DonneesTableauDeBord | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    Promise.all([getStats(), getTransactions({ limite: NOMBRE_DERNIERES_TRANSACTIONS })])
      .then(([statistiques, transactions]) => {
        if (!annule) setDonnees({ statistiques, transactions });
      })
      .catch((exception: unknown) => {
        if (!annule) setErreur(messageErreur(exception));
      });
    return () => {
      annule = true;
    };
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;

  const chargement = donnees === null;
  const stats = donnees?.statistiques;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteIndicateur
          icone={Wallet}
          libelle="Total des soldes"
          valeur={formaterMontant(stats?.soldeTotal ?? 0)}
          chargement={chargement}
        />
        <CarteIndicateur
          icone={UserCheck}
          libelle="Comptes actifs"
          valeur={formaterNombre(stats?.collaborateursActifs ?? 0)}
          detail={`sur ${formaterNombre(stats?.nombreCollaborateurs ?? 0)} collaborateurs`}
          chargement={chargement}
        />
        <CarteIndicateur
          icone={ArrowDownLeft}
          libelle="Rechargements du jour"
          valeur={libelleOperations(stats?.creditsDuJour.nombre ?? 0)}
          detail={formaterMontant(stats?.creditsDuJour.montant ?? 0)}
          chargement={chargement}
        />
        <CarteIndicateur
          icone={ArrowUpRight}
          libelle="Débits du jour"
          valeur={libelleOperations(stats?.debitsDuJour.nombre ?? 0)}
          detail={formaterMontant(stats?.debitsDuJour.montant ?? 0)}
          chargement={chargement}
        />
      </div>
      <GraphiqueTransactions activite={stats?.activite7Jours ?? []} chargement={chargement} />
      <DernieresTransactions transactions={donnees?.transactions ?? []} chargement={chargement} />
    </div>
  );
}
