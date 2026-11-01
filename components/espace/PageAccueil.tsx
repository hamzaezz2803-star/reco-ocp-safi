"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ReceiptText, ShoppingBag } from "lucide-react";
import type { Transaction } from "@/types";
import { cleJour } from "@/lib/dates";
import { formaterDateHeure, formaterMontant, formaterNombre } from "@/lib/format";
import { EtatVide } from "@/components/ui/EtatVide";
import { TitrePage } from "@/components/ui/TitrePage";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { CarteSolde } from "./CarteSolde";
import { ListeOperations, SqueletteOperations } from "./ListeOperations";
import { PetiteCarte } from "./PetiteCarte";
import { useMonCompte } from "./useMonCompte";

const NOMBRE_DERNIERES = 5;

function depensesDuMois(operations: Transaction[]): { total: number; nombre: number } {
  const mois = cleJour(new Date()).slice(0, 7);
  const depenses = operations.filter((o) => o.type === "DEBIT" && cleJour(new Date(o.date)).startsWith(mois));
  const centimes = depenses.reduce((somme, o) => somme + Math.round(o.montant * 100), 0);
  return { total: centimes / 100, nombre: depenses.length };
}

export function PageAccueil() {
  const { prenom, nom } = useSessionCourante();
  const { compte, erreur } = useMonCompte();

  if (erreur) return <MessageErreur message={erreur} />;

  const operations = compte?.operations ?? [];
  // Les opérations arrivent triées des plus récentes aux plus anciennes.
  const dernierRechargement = operations.find((o) => o.type === "CREDIT");
  const depenses = depensesDuMois(operations);

  return (
    <div className="flex flex-col gap-5">
      <TitrePage>Bonjour {prenom ?? nom} !</TitrePage>
      <CarteSolde solde={compte?.solde ?? null} />

      <div className="grid grid-cols-2 gap-3">
        <PetiteCarte
          icone={ArrowDownLeft}
          titre="Dernier rechargement"
          valeur={compte === null ? null : dernierRechargement ? formaterMontant(dernierRechargement.montant) : "Aucun"}
          detail={dernierRechargement ? formaterDateHeure(dernierRechargement.date) : undefined}
        />
        <PetiteCarte
          icone={ShoppingBag}
          titre="Dépenses du mois"
          valeur={compte === null ? null : formaterMontant(depenses.total)}
          detail={`${formaterNombre(depenses.nombre)} dépense${depenses.nombre > 1 ? "s" : ""}`}
        />
      </div>

      <section aria-labelledby="titre-dernieres" className="rounded-xl border border-bordure bg-surface px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 id="titre-dernieres" className="whitespace-nowrap font-semibold text-texte">
            Dernières opérations
          </h2>
          <Link
            href="/espace/historique"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-md text-sm font-medium text-primaire hover:underline focus-visible:outline-2 focus-visible:outline-primaire"
          >
            Voir tout l&apos;historique
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {compte === null ? (
          <SqueletteOperations nombre={NOMBRE_DERNIERES} />
        ) : operations.length === 0 ? (
          <EtatVide icone={ReceiptText} message="Aucune opération pour le moment. Vos rechargements et dépenses apparaîtront ici." />
        ) : (
          <ListeOperations operations={operations.slice(0, NOMBRE_DERNIERES)} />
        )}
      </section>
    </div>
  );
}
