"use client";

import type { RapportImport } from "@/types";
import { formaterNombre } from "@/lib/format";
import { Bouton } from "@/components/ui/Bouton";
import { Modale } from "@/components/ui/Modale";

function Compteur({ libelle, valeur }: { libelle: string; valeur: number }) {
  return (
    <div className="rounded-lg border border-bordure px-3 py-2">
      <p className="text-xs text-texte-secondaire">{libelle}</p>
      <p className="text-xl font-semibold tabular-nums text-texte">{formaterNombre(valeur)}</p>
    </div>
  );
}

export function ModaleRapportImport({ rapport, fermer }: { rapport: RapportImport; fermer: () => void }) {
  const { crees, misAJour, erreurs } = rapport;

  return (
    <Modale ouverte titre="Rapport d'import" fermer={fermer} pied={<Bouton onClick={fermer}>Fermer</Bouton>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-2">
          <Compteur libelle="Créés" valeur={crees} />
          <Compteur libelle="Mis à jour" valeur={misAJour} />
          <Compteur libelle="En erreur" valeur={erreurs.length} />
        </div>
        {erreurs.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-texte">Lignes non importées</h3>
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-texte-secondaire">
                <tr>
                  <th scope="col" className="py-1.5 pr-3 font-medium">
                    Ligne
                  </th>
                  <th scope="col" className="py-1.5 pr-3 font-medium">
                    Matricule
                  </th>
                  <th scope="col" className="py-1.5 font-medium">
                    Raison
                  </th>
                </tr>
              </thead>
              <tbody>
                {erreurs.map((erreur) => (
                  <tr key={erreur.numeroLigne} className="border-t border-bordure align-top">
                    <td className="py-2 pr-3 tabular-nums text-texte">{erreur.numeroLigne}</td>
                    <td className="py-2 pr-3 tabular-nums text-texte">{erreur.matricule || "–"}</td>
                    <td className="py-2 text-erreur">{erreur.raison}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modale>
  );
}
