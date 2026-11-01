"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useTable } from "@tanstack/react-table";
import type { UtilisateurPublic } from "@/types";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { fonctionnalitesTableau } from "@/components/ui/tableau/fonctionnalites";
import { TableauDonnees } from "@/components/ui/tableau/TableauDonnees";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { creerColonnesUtilisateurs, type ActionsUtilisateur } from "./colonnesUtilisateurs";
import { ConfirmationStatutUtilisateur } from "./ConfirmationStatutUtilisateur";
import { BarreFiltresUtilisateurs, filtrerUtilisateurs, FILTRES_UTILISATEURS_INITIAUX, type FiltresUtilisateurs } from "./FiltresUtilisateurs";
import { ModaleUtilisateur } from "./ModaleUtilisateur";
import { ReinitialisationMotDePasse } from "./ReinitialisationMotDePasse";
import { useEnregistrementUtilisateur } from "./useEnregistrementUtilisateur";
import { useUtilisateurs } from "./useUtilisateurs";

// Une seule fenêtre ouverte à la fois ; `cle` repart d'un formulaire neuf à chaque ouverture.
type Fenetre =
  | { type: "edition"; cle: number; utilisateur?: UtilisateurPublic }
  | { type: "motDePasse" | "statut"; utilisateur: UtilisateurPublic }
  | null;

const ETAT_INITIAL = { pagination: { pageIndex: 0, pageSize: 10 }, sorting: [{ id: "nom", desc: false }] };
const AUCUN_UTILISATEUR: UtilisateurPublic[] = [];

export function PageUtilisateurs() {
  const { id: idConnecte } = useSessionCourante();
  const { utilisateurs, erreur, enregistrerUtilisateur } = useUtilisateurs();
  const [filtres, setFiltres] = useState<FiltresUtilisateurs>(FILTRES_UTILISATEURS_INITIAUX);
  const [fenetre, setFenetre] = useState<Fenetre>(null);
  const fermer = () => setFenetre(null);
  const utilisateurEdite = fenetre?.type === "edition" ? fenetre.utilisateur : undefined;
  const enregistrer = useEnregistrementUtilisateur(utilisateurEdite, enregistrerUtilisateur, fermer);

  const actions = useMemo<ActionsUtilisateur>(
    () => ({
      modifier: (utilisateur) => setFenetre({ type: "edition", cle: Date.now(), utilisateur }),
      reinitialiserMotDePasse: (utilisateur) => setFenetre({ type: "motDePasse", utilisateur }),
      basculerStatut: (utilisateur) => setFenetre({ type: "statut", utilisateur }),
    }),
    [],
  );
  const colonnes = useMemo(() => creerColonnesUtilisateurs(actions, idConnecte), [actions, idConnecte]);
  const lignesFiltrees = useMemo(() => (utilisateurs ? filtrerUtilisateurs(utilisateurs, filtres) : AUCUN_UTILISATEUR), [utilisateurs, filtres]);
  const emailsExistants = useMemo(() => new Set((utilisateurs ?? []).map((u) => u.email.toLowerCase())), [utilisateurs]);
  const table = useTable({
    features: fonctionnalitesTableau,
    columns: colonnes,
    data: lignesFiltrees,
    getRowId: (utilisateur) => utilisateur.id,
    initialState: ETAT_INITIAL,
  });

  if (erreur) return <MessageErreur message={erreur} />;

  return (
    <Carte>
      <div className="mb-4 flex flex-col gap-4">
        <div className="flex justify-end">
          <Bouton onClick={() => setFenetre({ type: "edition", cle: Date.now() })} disabled={utilisateurs === null}>
            <Plus className="size-4" aria-hidden />
            Ajouter un utilisateur
          </Bouton>
        </div>
        <BarreFiltresUtilisateurs filtres={filtres} changer={(modif) => setFiltres((actuels) => ({ ...actuels, ...modif }))} />
      </div>

      <TableauDonnees table={table} chargement={utilisateurs === null} messageVide="Aucun utilisateur ne correspond à votre recherche." />

      {fenetre?.type === "edition" && (
        <ModaleUtilisateur
          key={fenetre.cle}
          utilisateur={fenetre.utilisateur}
          estMoi={fenetre.utilisateur?.id === idConnecte}
          emailsExistants={emailsExistants}
          fermer={fermer}
          enregistrer={enregistrer}
        />
      )}
      {fenetre?.type === "motDePasse" && <ReinitialisationMotDePasse utilisateur={fenetre.utilisateur} fermer={fermer} />}
      {fenetre?.type === "statut" && (
        <ConfirmationStatutUtilisateur utilisateur={fenetre.utilisateur} fermer={fermer} apresChangement={enregistrerUtilisateur} />
      )}
    </Carte>
  );
}
