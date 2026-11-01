"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import type { RapportImport } from "@/types";
import { importerCollaborateurs } from "@/lib/api";
import { ErreurFichierExcel, genererModeleCollaborateurs, lireFichierCollaborateurs } from "@/lib/excel-collaborateurs";
import { messageErreur } from "@/lib/navigation";
import { telechargerFichier } from "@/lib/telechargement";
import { Bouton } from "@/components/ui/Bouton";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { ModaleRapportImport } from "./ModaleRapportImport";

const NOM_MODELE = "modele-import-collaborateurs.xlsx";

function resumeImport({ crees, misAJour, erreurs }: RapportImport): string {
  const resume = `Import terminé : ${crees} créé(s), ${misAJour} mis à jour`;
  return erreurs.length > 0 ? `${resume}, ${erreurs.length} ligne(s) en erreur.` : `${resume}.`;
}

// Boutons « Importer » et « Télécharger le modèle », avec le rapport affiché en fin d'import.
export function ImportCollaborateurs({ apresImport }: { apresImport: () => Promise<void> }) {
  const notifications = useNotifications();
  const champFichier = useRef<HTMLInputElement>(null);
  const [importEnCours, setImportEnCours] = useState(false);
  const [rapport, setRapport] = useState<RapportImport | null>(null);

  async function importer(evenement: ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0];
    // Réinitialise le champ : choisir à nouveau le même fichier relancera l'import.
    evenement.target.value = "";
    if (!fichier) return;

    setImportEnCours(true);
    try {
      const resultat = await importerCollaborateurs(await lireFichierCollaborateurs(fichier));
      await apresImport();
      setRapport(resultat);
      const notifier = resultat.erreurs.length > 0 ? notifications.erreur : notifications.succes;
      notifier(resumeImport(resultat));
    } catch (exception) {
      notifications.erreur(exception instanceof ErreurFichierExcel ? exception.message : messageErreur(exception));
    } finally {
      setImportEnCours(false);
    }
  }

  async function telechargerModele() {
    try {
      telechargerFichier(await genererModeleCollaborateurs(), NOM_MODELE);
    } catch {
      notifications.erreur("Le modèle n'a pas pu être généré. Veuillez réessayer.");
    }
  }

  return (
    <>
      <Bouton variante="secondaire" onClick={telechargerModele}>
        <Download className="size-4" aria-hidden />
        Télécharger le modèle
      </Bouton>
      <Bouton variante="secondaire" chargement={importEnCours} onClick={() => champFichier.current?.click()}>
        {!importEnCours && <Upload className="size-4" aria-hidden />}
        {importEnCours ? "Import en cours..." : "Importer"}
      </Bouton>
      <input
        ref={champFichier}
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={importer}
        className="hidden"
        aria-hidden
        tabIndex={-1}
      />
      {rapport && <ModaleRapportImport rapport={rapport} fermer={() => setRapport(null)} />}
    </>
  );
}
