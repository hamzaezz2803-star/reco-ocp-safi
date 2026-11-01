"use client";

import { useState, type FormEvent } from "react";
import { RefreshCw } from "lucide-react";
import type { UtilisateurPublic } from "@/types";
import { genererMotDePasseProvisoire, REGLE_MOT_DE_PASSE } from "@/lib/mot-de-passe";
import { Bouton } from "@/components/ui/Bouton";
import { ChampSelection } from "@/components/ui/ChampSelection";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Modale } from "@/components/ui/Modale";
import type { EchecUtilisateur } from "./useEnregistrementUtilisateur";
import { validerUtilisateur, type ErreursUtilisateur, type FormulaireUtilisateur } from "./validationUtilisateur";

const ID_FORMULAIRE = "formulaire-utilisateur";
const OPTIONS_ROLE = [
  { valeur: "admin", libelle: "Administrateur" },
  { valeur: "super_admin", libelle: "Super administrateur" },
];

interface ProprietesModaleUtilisateur {
  // Absent : création ; présent : modification du nom et du rôle.
  utilisateur?: UtilisateurPublic;
  estMoi: boolean;
  emailsExistants: ReadonlySet<string>;
  fermer: () => void;
  enregistrer: (formulaire: FormulaireUtilisateur) => Promise<EchecUtilisateur | void>;
}

export function ModaleUtilisateur({ utilisateur, estMoi, emailsExistants, fermer, enregistrer }: ProprietesModaleUtilisateur) {
  const creation = utilisateur === undefined;
  const [formulaire, setFormulaire] = useState<FormulaireUtilisateur>({
    nom: utilisateur?.nom ?? "",
    email: utilisateur?.email ?? "",
    role: utilisateur?.role ?? "admin",
    motDePasse: creation ? genererMotDePasseProvisoire() : "",
  });
  const [erreurs, setErreurs] = useState<ErreursUtilisateur>({});
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  function changer(champ: keyof FormulaireUtilisateur, valeur: string) {
    setFormulaire((actuel) => ({ ...actuel, [champ]: valeur }));
    setErreurs((actuelles) => ({ ...actuelles, [champ]: undefined }));
  }

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const erreursLocales = validerUtilisateur(formulaire, creation, emailsExistants);
    setErreurs(erreursLocales);
    if (Object.keys(erreursLocales).length > 0) return;

    setEnCours(true);
    setErreurGenerale(null);
    const echec = await enregistrer(formulaire);
    setEnCours(false);
    if (echec?.champs) setErreurs(echec.champs);
    if (echec?.message) setErreurGenerale(echec.message);
  }

  return (
    <Modale
      ouverte
      titre={creation ? "Ajouter un utilisateur" : "Modifier l'utilisateur"}
      fermer={fermer}
      pied={
        <>
          <Bouton variante="secondaire" onClick={fermer} disabled={enCours}>
            Annuler
          </Bouton>
          <Bouton type="submit" form={ID_FORMULAIRE} chargement={enCours}>
            {creation ? "Créer le compte" : "Enregistrer"}
          </Bouton>
        </>
      }
    >
      <form id={ID_FORMULAIRE} onSubmit={soumettre} noValidate className="flex flex-col gap-4">
        <ChampTexte id="utilisateur-nom" libelle="Nom complet" autoComplete="off" value={formulaire.nom} erreur={erreurs.nom} disabled={enCours} onChange={(e) => changer("nom", e.target.value)} />
        <ChampTexte
          id="utilisateur-email"
          libelle="Email"
          type="email"
          autoComplete="off"
          placeholder="prenom.nom@ocp.ma"
          value={formulaire.email}
          erreur={erreurs.email}
          disabled={enCours || !creation}
          onChange={(e) => changer("email", e.target.value)}
        />
        <ChampSelection
          id="utilisateur-role"
          libelle="Rôle"
          options={OPTIONS_ROLE}
          value={formulaire.role}
          erreur={erreurs.role}
          disabled={enCours || estMoi}
          onChange={(e) => changer("role", e.target.value)}
        />
        {estMoi && <p className="-mt-2 text-xs text-texte-secondaire">Vous ne pouvez pas changer votre propre rôle.</p>}
        {creation && (
          <div className="flex flex-col gap-1.5">
            <ChampTexte
              id="utilisateur-mot-de-passe"
              libelle="Mot de passe provisoire"
              autoComplete="off"
              className="font-mono"
              value={formulaire.motDePasse}
              erreur={erreurs.motDePasse}
              disabled={enCours}
              onChange={(e) => changer("motDePasse", e.target.value)}
              accessoire={
                <button
                  type="button"
                  onClick={() => changer("motDePasse", genererMotDePasseProvisoire())}
                  aria-label="Générer un autre mot de passe"
                  title="Générer un autre mot de passe"
                  className="rounded-md p-2 text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
                >
                  <RefreshCw className="size-4" aria-hidden />
                </button>
              }
            />
            {!erreurs.motDePasse && (
              <p className="text-xs text-texte-secondaire">{REGLE_MOT_DE_PASSE} Transmettez-le à la personne : il ne sera plus affiché.</p>
            )}
          </div>
        )}
        {erreurGenerale && <MessageErreur message={erreurGenerale} />}
      </form>
    </Modale>
  );
}
