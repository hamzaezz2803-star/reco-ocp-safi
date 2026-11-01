"use client";

import { useState, type FormEvent } from "react";
import { RefreshCw, Send } from "lucide-react";
import { genererTransactionId, lireMontant, type RequeteRechargement } from "@/lib/simulation-reco";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { ChampTexte } from "@/components/ui/ChampTexte";
import type { LigneCollaborateur } from "@/components/admin/collaborateurs/useCollaborateurs";
import { ApercuCollaborateur } from "./ApercuCollaborateur";

const MONTANTS_RAPIDES = [50, 100, 200, 500];
const ID_LISTE_MATRICULES = "liste-matricules-reco";

interface ProprietesFormulaireRechargement {
  collaborateurs: LigneCollaborateur[];
  enCours: boolean;
  envoyer: (requete: RequeteRechargement) => Promise<boolean>;
}

// Aucune validation ici : la saisie part telle quelle, pour voir les erreurs renvoyées par l'API.
export function FormulaireRechargement({ collaborateurs, enCours, envoyer }: ProprietesFormulaireRechargement) {
  const [transactionId, setTransactionId] = useState(genererTransactionId);
  const [matricule, setMatricule] = useState("");
  const [montant, setMontant] = useState("");
  const selectionne = collaborateurs.find((c) => c.matricule === matricule.trim());

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const accepte = await envoyer({ transactionId, matricule: matricule.trim(), montant: lireMontant(montant) });
    // Un nouvel identifiant après un crédit réussi : le prochain envoi n'est pas un doublon involontaire.
    if (accepte) setTransactionId(genererTransactionId());
  }

  return (
    <Carte titre="Envoyer un rechargement">
      <form onSubmit={soumettre} noValidate className="flex flex-col gap-4">
        <ChampTexte
          id="reco-transaction-id"
          libelle="transaction_id"
          value={transactionId}
          onChange={(evenement) => setTransactionId(evenement.target.value)}
          className="font-mono text-sm"
          autoComplete="off"
          accessoire={
            <button
              type="button"
              onClick={() => setTransactionId(genererTransactionId())}
              aria-label="Générer un nouvel identifiant"
              title="Générer un nouvel identifiant"
              className="rounded-md p-2 text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
            >
              <RefreshCw className="size-4" aria-hidden />
            </button>
          }
        />

        <div className="flex flex-col gap-2">
          <ChampTexte
            id="reco-matricule"
            libelle="Matricule"
            list={ID_LISTE_MATRICULES}
            value={matricule}
            onChange={(evenement) => setMatricule(evenement.target.value)}
            placeholder="Ex. 104215"
            autoComplete="off"
          />
          {/* Autocomplétion native : le navigateur propose les matricules avec le nom en libellé. */}
          <datalist id={ID_LISTE_MATRICULES}>
            {collaborateurs.map((c) => (
              <option key={c.matricule} value={c.matricule} label={`${c.prenom} ${c.nom}`} />
            ))}
          </datalist>
          <ApercuCollaborateur matricule={matricule} collaborateur={selectionne} />
        </div>

        <div className="flex flex-col gap-2">
          <ChampTexte
            id="reco-montant"
            libelle="Montant (MAD)"
            inputMode="decimal"
            value={montant}
            onChange={(evenement) => setMontant(evenement.target.value)}
            placeholder="Ex. 250"
            autoComplete="off"
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Montants rapides">
            {MONTANTS_RAPIDES.map((valeur) => (
              <button
                key={valeur}
                type="button"
                onClick={() => setMontant(String(valeur))}
                aria-pressed={lireMontant(montant) === valeur}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-primaire ${
                  lireMontant(montant) === valeur
                    ? "border-primaire bg-primaire-doux text-primaire"
                    : "border-bordure text-texte hover:bg-primaire-doux"
                }`}
              >
                {valeur} MAD
              </button>
            ))}
          </div>
        </div>

        <Bouton type="submit" chargement={enCours} className="w-full sm:w-auto sm:self-start">
          {!enCours && <Send className="size-4" aria-hidden />}
          Envoyer le rechargement
        </Bouton>
      </form>
    </Carte>
  );
}
