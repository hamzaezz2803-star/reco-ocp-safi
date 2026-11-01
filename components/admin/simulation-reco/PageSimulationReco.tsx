"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { envoyerRechargement, type ReponseSimulee, type RequeteRechargement } from "@/lib/simulation-reco";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { Squelette } from "@/components/ui/Squelette";
import { useCollaborateurs } from "@/components/admin/collaborateurs/useCollaborateurs";
import { FormatWebhook } from "./FormatWebhook";
import { FormulaireRechargement } from "./FormulaireRechargement";
import { JournalEnvois } from "./JournalEnvois";
import { ResultatReponse } from "./ResultatReponse";
import { useJournalEnvois } from "./useJournalEnvois";

function Bandeau() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-bordure bg-primaire-doux px-4 py-3 text-sm text-texte">
      <Info className="mt-0.5 size-5 shrink-0 text-primaire" aria-hidden />
      <p>
        Cette page simule un rechargement envoyé par RECO. En production, ces rechargements arriveront automatiquement.
      </p>
    </div>
  );
}

export function PageSimulationReco() {
  const { lignes, erreur, mettreAJourSolde } = useCollaborateurs();
  const journal = useJournalEnvois();
  const [reponse, setReponse] = useState<ReponseSimulee | null>(null);
  const [derniereRequete, setDerniereRequete] = useState<RequeteRechargement | null>(null);
  const [enCours, setEnCours] = useState(false);

  // Renvoie true si le rechargement a été crédité (pour générer un nouvel identifiant).
  async function envoyer(requete: RequeteRechargement): Promise<boolean> {
    setEnCours(true);
    const resultat = await envoyerRechargement(requete);
    setEnCours(false);
    setReponse(resultat);
    setDerniereRequete(requete);
    journal.ajouter(requete, resultat);
    if (resultat.nouveauSolde !== undefined) mettreAJourSolde(requete.matricule, resultat.nouveauSolde);
    return resultat.nature === "succes";
  }

  if (erreur) return <MessageErreur message={erreur} />;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Bandeau />
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        {lignes === null ? (
          <Squelette className="h-112 w-full rounded-xl" />
        ) : (
          <FormulaireRechargement collaborateurs={lignes} enCours={enCours} envoyer={envoyer} />
        )}
        <ResultatReponse
          reponse={reponse}
          enCours={enCours}
          renvoyer={() => derniereRequete && void envoyer(derniereRequete)}
        />
      </div>
      <JournalEnvois entrees={journal.entrees} vider={journal.vider} />
      <FormatWebhook />
    </div>
  );
}
