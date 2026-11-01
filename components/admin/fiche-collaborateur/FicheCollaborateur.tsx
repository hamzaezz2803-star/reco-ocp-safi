"use client";

import { useParams } from "next/navigation";
import { UserX } from "lucide-react";
import { Carte } from "@/components/ui/Carte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Squelette } from "@/components/ui/Squelette";
import { ActionsFiche } from "./ActionsFiche";
import { CarteSolde } from "./CarteSolde";
import { EnTeteFiche } from "./EnTeteFiche";
import { HistoriqueTransactions } from "./HistoriqueTransactions";
import { LienRetour } from "./LienRetour";
import { useFicheCollaborateur } from "./useFicheCollaborateur";

function FicheIntrouvable({ matricule }: { matricule: string }) {
  return (
    <Carte>
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <UserX className="size-8 text-texte-secondaire" aria-hidden />
        <h2 className="text-lg font-semibold text-texte">Collaborateur introuvable</h2>
        <p className="text-sm text-texte-secondaire">Aucun collaborateur ne porte le matricule « {matricule} ».</p>
        <LienRetour />
      </div>
    </Carte>
  );
}

function SqueletteFiche() {
  return (
    <div role="status" aria-label="Chargement de la fiche" className="flex flex-col gap-4 md:gap-6">
      <div className="flex items-center gap-4">
        <Squelette className="size-14 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Squelette className="h-6 w-48" />
          <Squelette className="h-4 w-72 max-w-full" />
        </div>
      </div>
      <Squelette className="h-48 w-full rounded-xl" />
      <Squelette className="h-80 w-full rounded-xl" />
    </div>
  );
}

function ContenuFiche({ matricule }: { matricule: string }) {
  const { etat, appliquerDebit, appliquerCollaborateur } = useFicheCollaborateur(matricule);

  // La fiche introuvable porte déjà son propre lien de retour.
  if (etat.statut === "introuvable") return <FicheIntrouvable matricule={matricule} />;

  return (
    <div className="flex flex-col gap-4">
      <LienRetour />
      {etat.statut === "chargement" && <SqueletteFiche />}
      {etat.statut === "erreur" && <MessageErreur message={etat.message} />}
      {etat.statut === "pret" && (
        <div className="flex flex-col gap-4 md:gap-6">
          <EnTeteFiche collaborateur={etat.donnees.collaborateur} />
          <ActionsFiche
            collaborateur={etat.donnees.collaborateur}
            solde={etat.donnees.solde.solde}
            apresDebit={appliquerDebit}
            apresModification={appliquerCollaborateur}
          />
          <CarteSolde solde={etat.donnees.solde} transactions={etat.donnees.transactions} />
          <HistoriqueTransactions
            collaborateur={etat.donnees.collaborateur}
            solde={etat.donnees.solde.solde}
            transactions={etat.donnees.transactions}
          />
        </div>
      )}
    </div>
  );
}

export function FicheCollaborateur() {
  const params = useParams<{ matricule: string }>();
  const matricule = decodeURIComponent(params.matricule);
  // Clé : une autre fiche repart d'un état de chargement neuf.
  return <ContenuFiche key={matricule} matricule={matricule} />;
}
