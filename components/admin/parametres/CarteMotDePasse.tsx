"use client";

import { useState, type FormEvent } from "react";
import { changerMotDePasse, estErreurApi } from "@/lib/api";
import { REGLE_MOT_DE_PASSE, respecteRegleMotDePasse } from "@/lib/mot-de-passe";
import { messageErreur } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { ChampMotDePasse } from "@/components/ui/ChampMotDePasse";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

interface Saisie {
  ancien: string;
  nouveau: string;
  confirmation: string;
}

type Erreurs = Partial<Record<keyof Saisie, string>>;

const SAISIE_VIDE: Saisie = { ancien: "", nouveau: "", confirmation: "" };

function valider({ ancien, nouveau, confirmation }: Saisie): Erreurs {
  const erreurs: Erreurs = {};
  if (!ancien) erreurs.ancien = "Saisissez votre mot de passe actuel.";
  if (!respecteRegleMotDePasse(nouveau)) erreurs.nouveau = REGLE_MOT_DE_PASSE;
  else if (nouveau === ancien) erreurs.nouveau = "Le nouveau mot de passe doit être différent de l'actuel.";
  if (confirmation !== nouveau) erreurs.confirmation = "Les deux mots de passe ne correspondent pas.";
  return erreurs;
}

export function CarteMotDePasse() {
  const notifications = useNotifications();
  const [saisie, setSaisie] = useState<Saisie>(SAISIE_VIDE);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [enCours, setEnCours] = useState(false);

  function changer(champ: keyof Saisie, valeur: string) {
    setSaisie((actuelle) => ({ ...actuelle, [champ]: valeur }));
    setErreurs((actuelles) => ({ ...actuelles, [champ]: undefined }));
  }

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const erreursLocales = valider(saisie);
    setErreurs(erreursLocales);
    if (Object.keys(erreursLocales).length > 0) return;

    setEnCours(true);
    try {
      await changerMotDePasse(saisie.ancien, saisie.nouveau);
      setSaisie(SAISIE_VIDE);
      notifications.succes("Votre mot de passe a été changé.");
    } catch (exception) {
      // Un mot de passe actuel erroné s'affiche sous son champ.
      if (estErreurApi(exception) && exception.code === "MOT_DE_PASSE_INCORRECT") setErreurs({ ancien: exception.message });
      else notifications.erreur(messageErreur(exception));
    } finally {
      setEnCours(false);
    }
  }

  const proprietes = (champ: keyof Saisie) => ({
    id: `mot-de-passe-${champ}`,
    value: saisie[champ],
    erreur: erreurs[champ],
    disabled: enCours,
    onChange: (evenement: { target: { value: string } }) => changer(champ, evenement.target.value),
  });

  return (
    <Carte titre="Changer mon mot de passe">
      <form onSubmit={soumettre} noValidate className="flex flex-col gap-4">
        <ChampMotDePasse {...proprietes("ancien")} libelle="Mot de passe actuel" autoComplete="current-password" />
        <ChampMotDePasse {...proprietes("nouveau")} libelle="Nouveau mot de passe" autoComplete="new-password" />
        {!erreurs.nouveau && <p className="-mt-2 text-xs text-texte-secondaire">{REGLE_MOT_DE_PASSE}</p>}
        <ChampMotDePasse {...proprietes("confirmation")} libelle="Confirmer le nouveau mot de passe" autoComplete="new-password" />
        <Bouton type="submit" chargement={enCours} className="self-start">
          Changer le mot de passe
        </Bouton>
      </form>
    </Carte>
  );
}
