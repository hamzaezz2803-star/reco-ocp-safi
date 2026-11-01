"use client";

import { useState, type FormEvent } from "react";
import { SERVICES } from "@/types";
import { Bouton } from "@/components/ui/Bouton";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { Modale } from "@/components/ui/Modale";
import type { LigneCollaborateur } from "./useCollaborateurs";
import { validerFormulaire, type ErreursFormulaire, type FormulaireCollaborateur } from "./validationCollaborateur";

const OPTIONS_SERVICES = SERVICES.map((service) => ({ valeur: service, libelle: service }));
const ID_FORMULAIRE = "formulaire-collaborateur";

interface ProprietesModaleCollaborateur {
  // Absent : création ; présent : modification (matricule non modifiable).
  collaborateur?: LigneCollaborateur;
  matriculesExistants: ReadonlySet<string>;
  fermer: () => void;
  // Lève une erreur pour la laisser affichée ; renvoie les erreurs de champ venues de l'API.
  enregistrer: (formulaire: FormulaireCollaborateur) => Promise<ErreursFormulaire | void>;
}

// Monté à l'ouverture (clé différente à chaque fois) : le formulaire repart de zéro.
export function ModaleCollaborateur({ collaborateur, matriculesExistants, fermer, enregistrer }: ProprietesModaleCollaborateur) {
  const estModification = collaborateur !== undefined;
  const [formulaire, setFormulaire] = useState<FormulaireCollaborateur>({
    matricule: collaborateur?.matricule ?? "",
    nom: collaborateur?.nom ?? "",
    prenom: collaborateur?.prenom ?? "",
    service: collaborateur?.service ?? "",
  });
  const [erreurs, setErreurs] = useState<ErreursFormulaire>({});
  const [enCours, setEnCours] = useState(false);

  function changer(champ: keyof FormulaireCollaborateur, valeur: string) {
    setFormulaire((actuel) => ({ ...actuel, [champ]: valeur }));
    // L'erreur d'un champ disparaît dès qu'on le corrige.
    setErreurs((actuelles) => ({ ...actuelles, [champ]: undefined }));
  }

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const erreursLocales = validerFormulaire(formulaire, estModification ? null : matriculesExistants);
    setErreurs(erreursLocales);
    if (Object.keys(erreursLocales).length > 0) return;

    setEnCours(true);
    const erreursApi = await enregistrer(formulaire);
    setEnCours(false);
    if (erreursApi) setErreurs(erreursApi);
  }

  const proprietesChamp = (champ: keyof FormulaireCollaborateur) => ({
    id: `collaborateur-${champ}`,
    value: formulaire[champ],
    erreur: erreurs[champ],
    disabled: enCours,
    onChange: (evenement: { target: { value: string } }) => changer(champ, evenement.target.value),
  });

  return (
    <Modale
      ouverte
      titre={estModification ? "Modifier le collaborateur" : "Ajouter un collaborateur"}
      fermer={fermer}
      pied={
        <>
          <Bouton variante="secondaire" onClick={fermer} disabled={enCours}>
            Annuler
          </Bouton>
          <Bouton type="submit" form={ID_FORMULAIRE} chargement={enCours}>
            {estModification ? "Enregistrer" : "Ajouter"}
          </Bouton>
        </>
      }
    >
      <form id={ID_FORMULAIRE} onSubmit={soumettre} noValidate className="flex flex-col gap-4">
        <ChampTexte
          {...proprietesChamp("matricule")}
          libelle="Matricule"
          autoComplete="off"
          // Le focus va au premier champ modifiable à l'ouverture.
          autoFocus={!estModification}
          readOnly={estModification}
          disabled={enCours || estModification}
        />
        {estModification && (
          <p className="-mt-2 text-xs text-texte-secondaire">Le matricule relie le collaborateur à son solde : il ne peut pas être modifié.</p>
        )}
        <ChampTexte {...proprietesChamp("nom")} libelle="Nom" autoComplete="off" autoFocus={estModification} />
        <ChampTexte {...proprietesChamp("prenom")} libelle="Prénom" autoComplete="off" />
        <ChampSelection
          {...proprietesChamp("service")}
          libelle="Service"
          optionVide="Choisir un service"
          options={OPTIONS_SERVICES}
        />
        {!estModification && (
          <p className="text-xs text-texte-secondaire">
            Le collaborateur démarre avec un solde de 0,00 MAD. Son mot de passe initial est son matricule, à changer à la
            première connexion.
          </p>
        )}
      </form>
    </Modale>
  );
}
