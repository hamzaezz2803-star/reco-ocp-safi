"use client";

import { useState } from "react";
import { ArrowDownLeft, ShoppingBag } from "lucide-react";
import type { Transaction, TypeTransaction } from "@/types";
import { formaterMontant } from "@/lib/format";
import { Bouton } from "@/components/ui/Bouton";
import { EtatVide } from "@/components/ui/EtatVide";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { BoutonReleve } from "./BoutonReleve";
import { BarreFiltresHistorique, bornesPeriode, dansPeriode, FILTRES_INITIAUX, type FiltresHistorique } from "./FiltresHistorique";
import { ListeOperations, SqueletteOperations } from "./ListeOperations";
import { PetiteCarte } from "./PetiteCarte";
import { useMonCompte } from "./useMonCompte";

// Affichage progressif : 20 opérations, puis 20 de plus à chaque clic.
const TAILLE_LOT = 20;

function total(operations: Transaction[], type: TypeTransaction): number {
  return operations.filter((o) => o.type === type).reduce((somme, o) => somme + Math.round(o.montant * 100), 0) / 100;
}

export function PageHistorique() {
  const { compte, erreur } = useMonCompte();
  const [filtres, setFiltres] = useState<FiltresHistorique>(FILTRES_INITIAUX);
  const [nombreAffiche, setNombreAffiche] = useState(TAILLE_LOT);

  const bornes = bornesPeriode(filtres);
  // Le résumé couvre toute la période ; la liste applique en plus le filtre de type.
  // Calcul direct à chaque rendu : un collaborateur n'a que quelques dizaines d'opérations par mois.
  const dePeriode = (compte?.operations ?? []).filter((o) => dansPeriode(o, bornes));
  const affichables = filtres.type === "" ? dePeriode : dePeriode.filter((o) => o.type === filtres.type);

  function changer(modification: Partial<FiltresHistorique>) {
    setFiltres((actuels) => ({ ...actuels, ...modification }));
    setNombreAffiche(TAILLE_LOT);
  }

  if (erreur) return <MessageErreur message={erreur} />;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-semibold text-texte">Historique</h1>
      <BarreFiltresHistorique filtres={filtres} changer={changer} />

      <div className="grid grid-cols-2 gap-3">
        <PetiteCarte icone={ArrowDownLeft} titre="Total rechargé" valeur={compte ? formaterMontant(total(dePeriode, "CREDIT")) : null} />
        <PetiteCarte icone={ShoppingBag} titre="Total dépensé" valeur={compte ? formaterMontant(total(dePeriode, "DEBIT")) : null} />
      </div>

      {compte && (
        <BoutonReleve solde={compte.solde.solde} operations={affichables} type={filtres.type} {...bornes} />
      )}

      <section aria-label="Opérations" className="rounded-xl border border-bordure bg-surface p-4">
        {compte === null ? (
          <SqueletteOperations nombre={6} />
        ) : affichables.length === 0 ? (
          <EtatVide message="Aucune opération sur cette période." />
        ) : (
          <>
            <ListeOperations operations={affichables.slice(0, nombreAffiche)} grouperParJour />
            {affichables.length > nombreAffiche && (
              <Bouton variante="secondaire" onClick={() => setNombreAffiche((n) => n + TAILLE_LOT)} className="mt-4 w-full">
                Afficher plus ({affichables.length - nombreAffiche} restantes)
              </Bouton>
            )}
          </>
        )}
      </section>
    </div>
  );
}
