"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { UtilisateurPublic } from "@/types";
import { getMonProfil, modifierMonProfil } from "@/lib/api";
import { messageErreur } from "@/lib/navigation";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Squelette } from "@/components/ui/Squelette";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { useMiseAJourSession, useSessionCourante } from "@/components/protection/ContexteSession";
import { BadgeRole } from "@/components/admin/utilisateurs/BadgeRole";

function FormulaireProfil({ profil }: { profil: UtilisateurPublic }) {
  const notifications = useNotifications();
  const session = useSessionCourante();
  const mettreAJourSession = useMiseAJourSession();
  const [nom, setNom] = useState(profil.nom);
  const [erreur, setErreur] = useState<string | undefined>();
  const [enCours, setEnCours] = useState(false);

  async function enregistrer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (!nom.trim()) return setErreur("Le nom est obligatoire.");
    setEnCours(true);
    try {
      mettreAJourSession(await modifierMonProfil(nom));
      notifications.succes("Votre nom a été mis à jour.");
    } catch (exception) {
      notifications.erreur(messageErreur(exception));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <form onSubmit={enregistrer} noValidate className="flex flex-col gap-4">
      <ChampTexte
        id="profil-nom"
        libelle="Nom complet"
        value={nom}
        erreur={erreur}
        autoComplete="name"
        onChange={(evenement) => {
          setNom(evenement.target.value);
          setErreur(undefined);
        }}
      />
      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-medium text-texte">Email</dt>
          <dd className="mt-1 text-texte-secondaire">{profil.email}</dd>
        </div>
        <div>
          <dt className="font-medium text-texte">Rôle</dt>
          <dd className="mt-1">
            <BadgeRole role={profil.role} />
          </dd>
        </div>
      </dl>
      {/* Comparé au nom de la session, mis à jour après chaque enregistrement. */}
      <Bouton type="submit" chargement={enCours} disabled={nom.trim() === session.nom} className="self-start">
        Enregistrer
      </Bouton>
    </form>
  );
}

export function CarteProfil() {
  const [profil, setProfil] = useState<UtilisateurPublic | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;
    getMonProfil()
      .then((resultat) => !annule && setProfil(resultat))
      .catch((exception: unknown) => !annule && setErreur(messageErreur(exception)));
    return () => {
      annule = true;
    };
  }, []);

  return (
    <Carte titre="Mon profil">
      {erreur && <MessageErreur message={erreur} />}
      {!erreur && !profil && <Squelette className="h-40 w-full" />}
      {profil && <FormulaireProfil profil={profil} />}
    </Carte>
  );
}
