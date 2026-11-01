"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { contientTexte } from "@/lib/recherche";
import { avecPremierePage, etatTableauUrl } from "@/lib/useEtatTableauUrl";
import { useParametresUrl } from "@/lib/useParametresUrl";
import type { ActionsLigne } from "./colonnesCollaborateurs";
import { ConfirmationStatut } from "./ConfirmationStatut";
import { FiltresCollaborateurs, lireStatut, PARAMETRES_COLLABORATEURS, type Filtres } from "./FiltresCollaborateurs";
import { ImportCollaborateurs } from "./ImportCollaborateurs";
import { ModaleCollaborateur } from "./ModaleCollaborateur";
import { TableauCollaborateurs } from "./TableauCollaborateurs";
import { useCollaborateurs, type LigneCollaborateur } from "./useCollaborateurs";
import { useEnregistrementCollaborateur } from "./useEnregistrementCollaborateur";

// Modale ouverte : création (sans collaborateur) ou modification. `cle` force un formulaire neuf.
type Edition = { cle: number; collaborateur?: LigneCollaborateur } | null;

function filtrer(lignes: LigneCollaborateur[], { recherche, service, statut }: Filtres): LigneCollaborateur[] {
  return lignes.filter(
    (ligne) =>
      contientTexte([ligne.matricule, ligne.nom, ligne.prenom], recherche) &&
      (service === "" || ligne.service === service) &&
      (statut === "tous" || ligne.actif === (statut === "actifs")),
  );
}

export function PageCollaborateurs() {
  const { lignes, erreur, recharger, enregistrerLigne } = useCollaborateurs();
  // Recherche, filtres, tri et page vivent dans l'URL : retrouvés après un retour ou un rafraîchissement.
  const [parametres, modifierParametres] = useParametresUrl(PARAMETRES_COLLABORATEURS);
  const filtres = useMemo<Filtres>(
    () => ({ recherche: parametres.recherche, service: parametres.service, statut: lireStatut(parametres.statut) }),
    [parametres],
  );
  const [edition, setEdition] = useState<Edition>(null);
  const [aConfirmer, setAConfirmer] = useState<LigneCollaborateur | null>(null);
  const enregistrer = useEnregistrementCollaborateur(edition?.collaborateur, enregistrerLigne, () => setEdition(null));

  // Fonctions setState uniquement : stables, les colonnes du tableau ne sont créées qu'une fois.
  const actions = useMemo<ActionsLigne>(
    () => ({
      modifier: (collaborateur) => setEdition({ cle: Date.now(), collaborateur }),
      basculerStatut: setAConfirmer,
    }),
    [],
  );
  const lignesFiltrees = useMemo(() => (lignes === null ? null : filtrer(lignes, filtres)), [lignes, filtres]);
  const matriculesExistants = useMemo(() => new Set((lignes ?? []).map((l) => l.matricule)), [lignes]);

  if (erreur) return <MessageErreur message={erreur} />;

  return (
    <Carte>
      <div className="mb-4 flex flex-col gap-4">
        <div className="flex flex-wrap justify-end gap-2">
          <ImportCollaborateurs apresImport={recharger} />
          <Bouton onClick={() => setEdition({ cle: Date.now() })} disabled={lignes === null}>
            <Plus className="size-4" aria-hidden />
            Ajouter un collaborateur
          </Bouton>
        </div>
        <FiltresCollaborateurs filtres={filtres} changer={(modif) => modifierParametres(avecPremierePage(modif))} />
      </div>

      <TableauCollaborateurs
        lignes={lignesFiltrees}
        actions={actions}
        etat={etatTableauUrl(parametres, modifierParametres)}
        filtreActif={filtres.recherche !== "" || filtres.service !== "" || filtres.statut !== "tous"}
        messageVide={lignes?.length === 0 ? "Aucun collaborateur pour le moment." : "Aucun collaborateur ne correspond à votre recherche."}
      />

      {edition && (
        <ModaleCollaborateur
          key={edition.cle}
          collaborateur={edition.collaborateur}
          matriculesExistants={matriculesExistants}
          fermer={() => setEdition(null)}
          enregistrer={enregistrer}
        />
      )}
      {aConfirmer && (
        <ConfirmationStatut collaborateur={aConfirmer} fermer={() => setAConfirmer(null)} apresChangement={enregistrerLigne} />
      )}
    </Carte>
  );
}
