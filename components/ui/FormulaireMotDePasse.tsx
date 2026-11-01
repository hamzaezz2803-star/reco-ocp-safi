"use client";

import { useState, type FormEvent } from "react";
import { verifierRegles } from "@/lib/mot-de-passe";
import { Bouton } from "./Bouton";
import { ChampMotDePasse } from "./ChampMotDePasse";
import { ListeReglesMotDePasse } from "./ListeReglesMotDePasse";

// En cas d'échec, `erreurAncien` s'affiche sous le champ « ancien mot de passe » ;
// les autres erreurs sont affichées par la page appelante.
export type ResultatChangement = { reussi: true } | { reussi: false; erreurAncien?: string };

interface ProprietesFormulaireMotDePasse {
  prefixeId: string;
  libelleAncien: string;
  aideAncien?: string;
  // Valeur publique interdite comme mot de passe, ex. le matricule.
  interdit?: { valeur: string; libelle: string };
  libelleBouton: string;
  changer: (ancien: string, nouveau: string) => Promise<ResultatChangement>;
  // Après un changement réussi (ex. vider le formulaire ou rediriger).
  apresSucces?: () => void;
}

const VIDE = { ancien: "", nouveau: "", confirmation: "" };

// Formulaire commun aux espaces admin et collaborateur : trois champs, règles cochées en direct,
// bouton actif seulement quand tout est valide.
export function FormulaireMotDePasse({
  prefixeId,
  libelleAncien,
  aideAncien,
  interdit,
  libelleBouton,
  changer,
  apresSucces,
}: ProprietesFormulaireMotDePasse) {
  const [saisie, setSaisie] = useState(VIDE);
  const [erreurAncien, setErreurAncien] = useState<string | undefined>();
  const [enCours, setEnCours] = useState(false);

  const regles = verifierRegles(saisie.nouveau, { ancien: saisie.ancien, interdit });
  const reglesRespectees = regles.every((regle) => regle.respectee);
  const confirmationOk = saisie.confirmation !== "" && saisie.confirmation === saisie.nouveau;
  const valide = saisie.ancien !== "" && reglesRespectees && confirmationOk;

  function modifier(champ: keyof typeof VIDE, valeur: string) {
    setSaisie((actuelle) => ({ ...actuelle, [champ]: valeur }));
    if (champ === "ancien") setErreurAncien(undefined);
  }

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (!valide) return;
    setEnCours(true);
    try {
      const resultat = await changer(saisie.ancien, saisie.nouveau);
      if (!resultat.reussi) return setErreurAncien(resultat.erreurAncien);
      setSaisie(VIDE);
      apresSucces?.();
    } finally {
      setEnCours(false);
    }
  }

  const champ = (nom: keyof typeof VIDE) => ({
    id: `${prefixeId}-${nom}`,
    value: saisie[nom],
    disabled: enCours,
    onChange: (evenement: { target: { value: string } }) => modifier(nom, evenement.target.value),
  });
  const confirmationMessage =
    saisie.confirmation === "" ? undefined : confirmationOk ? undefined : "Les deux mots de passe ne correspondent pas.";

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <ChampMotDePasse {...champ("ancien")} libelle={libelleAncien} autoComplete="current-password" erreur={erreurAncien} />
        {aideAncien && !erreurAncien && <p className="text-xs text-texte-secondaire">{aideAncien}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <ChampMotDePasse
          {...champ("nouveau")}
          libelle="Nouveau mot de passe"
          autoComplete="new-password"
          aria-describedby={`${prefixeId}-regles`}
        />
        <ListeReglesMotDePasse id={`${prefixeId}-regles`} regles={regles} />
      </div>
      <ChampMotDePasse
        {...champ("confirmation")}
        libelle="Confirmer le nouveau mot de passe"
        autoComplete="new-password"
        erreur={confirmationMessage}
      />
      <Bouton type="submit" chargement={enCours} disabled={!valide} className="w-full sm:w-auto sm:self-start">
        {libelleBouton}
      </Bouton>
    </form>
  );
}
