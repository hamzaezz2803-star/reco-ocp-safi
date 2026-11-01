"use client";

import { useState } from "react";
import { ArrowUpRight, KeyRound, Pencil, Power, PowerOff } from "lucide-react";
import type { CollaborateurPublic, Transaction } from "@/types";
import { Bouton } from "@/components/ui/Bouton";
import { ConfirmationStatut } from "@/components/admin/collaborateurs/ConfirmationStatut";
import { ModaleCollaborateur } from "@/components/admin/collaborateurs/ModaleCollaborateur";
import { useEnregistrementCollaborateur } from "@/components/admin/collaborateurs/useEnregistrementCollaborateur";
import { ConfirmationMotDePasse } from "./ConfirmationMotDePasse";
import { ModaleDebit } from "./ModaleDebit";

type FenetreOuverte = "debit" | "motDePasse" | "statut" | "modification" | null;

// En modification, le matricule n'est pas vérifié : aucun matricule existant à transmettre.
const AUCUN_MATRICULE = new Set<string>();

interface ProprietesActionsFiche {
  collaborateur: CollaborateurPublic;
  solde: number;
  apresDebit: (transaction: Transaction) => void;
  apresModification: (collaborateur: CollaborateurPublic) => void;
}

export function ActionsFiche({ collaborateur, solde, apresDebit, apresModification }: ProprietesActionsFiche) {
  const [ouverte, setOuverte] = useState<FenetreOuverte>(null);
  const fermer = () => setOuverte(null);
  // Les composants de la liste des collaborateurs attendent une ligne avec son solde.
  const ligne = { ...collaborateur, solde };
  const enregistrer = useEnregistrementCollaborateur(ligne, apresModification, fermer);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setOuverte("debit")} disabled={!collaborateur.actif || solde <= 0}>
          <ArrowUpRight className="size-4" aria-hidden />
          Débiter
        </Bouton>
        <Bouton variante="secondaire" onClick={() => setOuverte("modification")}>
          <Pencil className="size-4" aria-hidden />
          Modifier
        </Bouton>
        <Bouton variante="secondaire" onClick={() => setOuverte("motDePasse")}>
          <KeyRound className="size-4" aria-hidden />
          Réinitialiser le mot de passe
        </Bouton>
        <Bouton variante="secondaire" onClick={() => setOuverte("statut")}>
          {collaborateur.actif ? <PowerOff className="size-4" aria-hidden /> : <Power className="size-4" aria-hidden />}
          {collaborateur.actif ? "Désactiver" : "Activer"}
        </Bouton>
      </div>
      {!collaborateur.actif && (
        <p className="text-sm text-texte-secondaire">Compte désactivé : aucun débit n&apos;est possible.</p>
      )}
      {collaborateur.actif && solde <= 0 && (
        <p className="text-sm text-texte-secondaire">Solde nul : aucun débit n&apos;est possible.</p>
      )}

      {ouverte === "debit" && (
        <ModaleDebit collaborateur={collaborateur} solde={solde} fermer={fermer} apresDebit={apresDebit} />
      )}
      {ouverte === "motDePasse" && <ConfirmationMotDePasse collaborateur={collaborateur} fermer={fermer} />}
      {ouverte === "statut" && <ConfirmationStatut collaborateur={ligne} fermer={fermer} apresChangement={apresModification} />}
      {ouverte === "modification" && (
        <ModaleCollaborateur collaborateur={ligne} matriculesExistants={AUCUN_MATRICULE} fermer={fermer} enregistrer={enregistrer} />
      )}
    </div>
  );
}
