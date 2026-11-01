"use client";

import { useEffect, useState } from "react";
import type { CollaborateurPublic } from "@/types";
import { changerMotDePasse, estErreurApi, getMonCompte } from "@/lib/api";
import { formaterDateHeure } from "@/lib/format";
import { messageErreur } from "@/lib/navigation";
import { Carte } from "@/components/ui/Carte";
import { FormulaireMotDePasse, type ResultatChangement } from "@/components/ui/FormulaireMotDePasse";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Squelette } from "@/components/ui/Squelette";
import { TitrePage } from "@/components/ui/TitrePage";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

function InformationsCompte({ compte }: { compte: CollaborateurPublic }) {
  const lignes = [
    { libelle: "Nom", valeur: compte.nom },
    { libelle: "Prénom", valeur: compte.prenom },
    { libelle: "Matricule", valeur: compte.matricule },
    { libelle: "Service", valeur: compte.service },
    { libelle: "Dernière connexion", valeur: compte.derniereConnexion ? formaterDateHeure(compte.derniereConnexion) : "Jamais" },
  ];
  return (
    <dl className="divide-y divide-bordure text-sm">
      {lignes.map(({ libelle, valeur }) => (
        <div key={libelle} className="flex justify-between gap-4 py-2.5">
          <dt className="text-texte-secondaire">{libelle}</dt>
          <dd className="text-right font-medium text-texte">{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PageProfil() {
  const notifications = useNotifications();
  const [compte, setCompte] = useState<CollaborateurPublic | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    getMonCompte()
      .then((resultat) => !annule && setCompte(resultat))
      .catch((exception: unknown) => !annule && setErreur(messageErreur(exception)));
    return () => {
      annule = true;
    };
  }, []);

  async function changer(ancien: string, nouveau: string): Promise<ResultatChangement> {
    try {
      await changerMotDePasse(ancien, nouveau);
      notifications.succes("Votre mot de passe a été changé.");
      return { reussi: true };
    } catch (exception) {
      if (estErreurApi(exception) && exception.code === "MOT_DE_PASSE_INCORRECT") {
        return { reussi: false, erreurAncien: exception.message };
      }
      notifications.erreur(messageErreur(exception));
      return { reussi: false };
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;

  return (
    <div className="flex flex-col gap-5">
      <TitrePage>Mon profil</TitrePage>
      <Carte titre="Mes informations">
        {compte ? <InformationsCompte compte={compte} /> : <Squelette className="h-48 w-full" />}
        <p className="mt-3 text-xs text-texte-secondaire">Une information inexacte ? Contactez votre service RH.</p>
      </Carte>
      <Carte titre="Changer mon mot de passe">
        {compte ? (
          <FormulaireMotDePasse
            prefixeId="profil-mot-de-passe"
            libelleAncien="Mot de passe actuel"
            interdit={{ valeur: compte.matricule, libelle: "votre matricule" }}
            libelleBouton="Changer le mot de passe"
            changer={changer}
          />
        ) : (
          <Squelette className="h-64 w-full" />
        )}
      </Carte>
    </div>
  );
}
