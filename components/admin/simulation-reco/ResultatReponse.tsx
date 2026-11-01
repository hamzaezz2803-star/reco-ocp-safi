import { Repeat, Send } from "lucide-react";
import type { ReponseSimulee } from "@/lib/simulation-reco";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { EtatVide } from "@/components/ui/EtatVide";
import { STYLES_REPONSE } from "./styleReponse";

interface ProprietesResultatReponse {
  reponse: ReponseSimulee | null;
  enCours: boolean;
  renvoyer: () => void;
}

// Réponse présentée comme celle de la future API : code HTTP et corps JSON.
export function ResultatReponse({ reponse, enCours, renvoyer }: ProprietesResultatReponse) {
  if (!reponse) {
    return (
      <Carte titre="Réponse de l'API">
        <EtatVide icone={Send} message="Envoyez un rechargement pour voir la réponse." />
      </Carte>
    );
  }

  const style = STYLES_REPONSE[reponse.nature];
  const Icone = style.icone;
  return (
    <Carte titre="Réponse de l'API">
      <div className={`flex flex-col gap-3 rounded-lg border p-4 ${style.carte}`} aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold ${style.badge}`}>
            <Icone className="size-4" aria-hidden />
            HTTP {reponse.codeHttp}
          </span>
          <span className="text-sm font-medium text-texte">{style.libelle}</span>
        </div>
        <pre className="overflow-x-auto rounded-md border border-bordure bg-surface p-3 font-mono text-xs leading-relaxed text-texte">
          {JSON.stringify(reponse.corps, null, 2)}
        </pre>
      </div>
      <Bouton variante="secondaire" onClick={renvoyer} chargement={enCours} className="mt-4">
        {!enCours && <Repeat className="size-4" aria-hidden />}
        Renvoyer le même rechargement
      </Bouton>
    </Carte>
  );
}
