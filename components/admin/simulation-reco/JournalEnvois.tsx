import { ScrollText, Trash2 } from "lucide-react";
import { formaterHeure } from "@/lib/format";
import { Bouton } from "@/components/ui/Bouton";
import { Carte } from "@/components/ui/Carte";
import { EtatVide } from "@/components/ui/EtatVide";
import { STYLES_REPONSE } from "./styleReponse";
import type { EntreeJournal } from "./useJournalEnvois";

const COLONNES = ["Heure", "transaction_id", "Matricule", "Montant", "Code HTTP", "Résultat"];

// Toutes les décimales envoyées : un « 10,555 » refusé ne doit pas apparaître arrondi à « 10,56 ».
const FORMAT_MONTANT_EXACT = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 10 });

function montantEnvoye(montant: number | null): string {
  return montant === null ? "Invalide" : `${FORMAT_MONTANT_EXACT.format(montant)} MAD`;
}

interface ProprietesJournalEnvois {
  entrees: EntreeJournal[];
  vider: () => void;
}

export function JournalEnvois({ entrees, vider }: ProprietesJournalEnvois) {
  return (
    <Carte
      titre="Journal des envois"
      action={
        <Bouton variante="secondaire" onClick={vider} disabled={entrees.length === 0}>
          <Trash2 className="size-4" aria-hidden />
          Vider le journal
        </Bouton>
      }
    >
      {entrees.length === 0 ? (
        <EtatVide icone={ScrollText} message="Aucun envoi pendant cette session. Les rechargements simulés apparaîtront ici." />
      ) : (
        <div className="-mx-4 overflow-x-auto sm:-mx-5">
          <table className="w-full min-w-180 text-left text-sm">
            <caption className="sr-only">Les 20 derniers envois, du plus récent au plus ancien</caption>
            <thead className="text-xs text-texte-secondaire">
              <tr>
                {COLONNES.map((colonne) => (
                  <th key={colonne} scope="col" className={`whitespace-nowrap px-3 py-2 font-medium ${colonne === "Montant" ? "text-right" : ""}`}>
                    {colonne}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entrees.map((entree) => {
                const style = STYLES_REPONSE[entree.nature];
                const Icone = style.icone;
                return (
                  <tr key={entree.id} className="border-t border-bordure text-texte">
                    <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-texte-secondaire">
                      {formaterHeure(new Date(entree.date))}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">{entree.transactionId || "(vide)"}</td>
                    <td className="px-3 py-2.5 tabular-nums">{entree.matricule || "(vide)"}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                      {montantEnvoye(entree.montant)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${style.badge}`}>
                        <Icone className="size-3.5" aria-hidden />
                        {entree.codeHttp}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-texte-secondaire">{entree.resultat}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Carte>
  );
}
