"use client";

import { useState, type FormEvent } from "react";
import type { CollaborateurPublic, Transaction } from "@/types";
import { debiter } from "@/lib/api";
import { formaterMontant } from "@/lib/format";
import { messageErreur } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Modale } from "@/components/ui/Modale";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { RecapitulatifDebit } from "./RecapitulatifDebit";
import { validerDebit, type SaisieDebit } from "./validationDebit";

const ID_FORMULAIRE = "formulaire-debit";

// Trois étapes : saisie, confirmation du récapitulatif, puis résultat avec le nouveau solde.
// L'étape finale garde le solde d'avant : la fiche, elle, affiche déjà le nouveau solde.
type Etape =
  | { nom: "saisie" }
  | { nom: "confirmation"; montant: number; libelle: string }
  | { nom: "termine"; transaction: Transaction; soldeAvant: number };

interface ProprietesModaleDebit {
  collaborateur: CollaborateurPublic;
  solde: number;
  fermer: () => void;
  apresDebit: (transaction: Transaction) => void;
}

export function ModaleDebit({ collaborateur, solde, fermer, apresDebit }: ProprietesModaleDebit) {
  const notifications = useNotifications();
  const [saisie, setSaisie] = useState<SaisieDebit>({ montant: "", libelle: "" });
  const [erreurs, setErreurs] = useState<Partial<Record<keyof SaisieDebit, string>>>({});
  const [etape, setEtape] = useState<Etape>({ nom: "saisie" });
  const [erreurApi, setErreurApi] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  function changer(champ: keyof SaisieDebit, valeur: string) {
    setSaisie((actuelle) => ({ ...actuelle, [champ]: valeur }));
    setErreurs((actuelles) => ({ ...actuelles, [champ]: undefined }));
  }

  function verifier(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const resultat = validerDebit(saisie, solde);
    if (!resultat.valide) return setErreurs(resultat.erreurs);
    setEtape({ nom: "confirmation", montant: resultat.montant, libelle: resultat.libelle });
  }

  async function confirmer(montant: number, libelle: string) {
    setEnCours(true);
    setErreurApi(null);
    try {
      const transaction = await debiter({ matricule: collaborateur.matricule, montant, libelle });
      apresDebit(transaction);
      setEtape({ nom: "termine", transaction, soldeAvant: solde });
      notifications.succes(`Débit de ${formaterMontant(montant)} effectué. Nouveau solde : ${formaterMontant(transaction.soldeApres)}.`);
    } catch (exception) {
      // Affichée dans la modale : une notification serait masquée tant qu'elle est ouverte.
      setErreurApi(messageErreur(exception));
    } finally {
      setEnCours(false);
    }
  }

  if (etape.nom === "termine") {
    return (
      <Modale ouverte titre="Débit effectué" fermer={fermer} pied={<Bouton onClick={fermer}>Fermer</Bouton>}>
        <RecapitulatifDebit
          collaborateur={collaborateur}
          montant={etape.transaction.montant}
          libelle={etape.transaction.libelle}
          soldeAvant={etape.soldeAvant}
          reference={etape.transaction.reference}
        />
      </Modale>
    );
  }

  if (etape.nom === "confirmation") {
    return (
      <Modale
        ouverte
        titre="Confirmer le débit"
        fermer={fermer}
        pied={
          <>
            <Bouton variante="secondaire" onClick={() => setEtape({ nom: "saisie" })} disabled={enCours}>
              Retour
            </Bouton>
            <Bouton variante="danger" chargement={enCours} onClick={() => confirmer(etape.montant, etape.libelle)}>
              Débiter {formaterMontant(etape.montant)}
            </Bouton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <RecapitulatifDebit collaborateur={collaborateur} montant={etape.montant} libelle={etape.libelle} soldeAvant={solde} />
          {erreurApi && <MessageErreur message={erreurApi} />}
        </div>
      </Modale>
    );
  }

  return (
    <Modale
      ouverte
      titre="Débiter le solde"
      fermer={fermer}
      pied={
        <>
          <Bouton variante="secondaire" onClick={fermer}>
            Annuler
          </Bouton>
          <Bouton type="submit" form={ID_FORMULAIRE}>
            Continuer
          </Bouton>
        </>
      }
    >
      <form id={ID_FORMULAIRE} onSubmit={verifier} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-texte-secondaire">
          Solde actuel de {collaborateur.prenom} {collaborateur.nom} :{" "}
          <strong className="tabular-nums text-texte">{formaterMontant(solde)}</strong>
        </p>
        <ChampTexte
          id="debit-montant"
          libelle="Montant (MAD)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Ex. 25,50"
          value={saisie.montant}
          erreur={erreurs.montant}
          onChange={(evenement) => changer("montant", evenement.target.value)}
        />
        <ChampTexte
          id="debit-libelle"
          libelle="Libellé"
          autoComplete="off"
          placeholder="Ex. Économat"
          maxLength={80}
          value={saisie.libelle}
          erreur={erreurs.libelle}
          onChange={(evenement) => changer("libelle", evenement.target.value)}
        />
      </form>
    </Modale>
  );
}
