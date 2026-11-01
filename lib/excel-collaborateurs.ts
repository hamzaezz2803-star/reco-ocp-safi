// Lecture et génération des fichiers Excel de collaborateurs, entièrement dans le navigateur.
// exceljs est chargé à la demande : il n'alourdit pas les pages qui ne l'utilisent pas.
import type { LigneImportCollaborateur } from "@/types";
import { SERVICES } from "@/types";
import { normaliserTexte } from "./recherche";

const TYPE_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const COLONNES = [
  { cle: "matricule", entete: "matricule" },
  { cle: "nom", entete: "nom" },
  { cle: "prenom", entete: "prénom" },
  { cle: "service", entete: "service" },
] as const;

type CleColonne = (typeof COLONNES)[number]["cle"];

// Erreur de structure du fichier : son message s'affiche tel quel à l'utilisateur.
export class ErreurFichierExcel extends Error {}

async function chargerExcel() {
  const { Workbook } = await import("exceljs");
  return Workbook;
}

// Repère chaque colonne par son en-tête (ligne 1), sans tenir compte de la casse ni des accents.
function repererColonnes(entetes: string[]): Record<CleColonne, number> {
  const positions = Object.fromEntries(
    COLONNES.map(({ cle }) => [cle, entetes.findIndex((entete) => normaliserTexte(entete) === cle)]),
  ) as Record<CleColonne, number>;
  const manquantes = COLONNES.filter(({ cle }) => positions[cle] === -1).map(({ entete }) => entete);
  if (manquantes.length > 0) {
    throw new ErreurFichierExcel(`Colonnes manquantes dans le fichier : ${manquantes.join(", ")}.`);
  }
  return positions;
}

export async function lireFichierCollaborateurs(fichier: File): Promise<LigneImportCollaborateur[]> {
  const Workbook = await chargerExcel();
  const classeur = new Workbook();
  try {
    await classeur.xlsx.load(await fichier.arrayBuffer());
  } catch {
    throw new ErreurFichierExcel("Le fichier n'est pas un classeur Excel (.xlsx) valide.");
  }
  const feuille = classeur.worksheets[0];
  if (!feuille) throw new ErreurFichierExcel("Le fichier ne contient aucune feuille.");

  const entetes: string[] = [];
  feuille.getRow(1).eachCell({ includeEmpty: true }, (cellule, numeroColonne) => {
    entetes[numeroColonne - 1] = cellule.text;
  });
  const positions = repererColonnes(entetes);
  const lignes: LigneImportCollaborateur[] = [];

  feuille.eachRow((ligne, numeroLigne) => {
    if (numeroLigne === 1) return;
    // `text` donne la valeur affichée : un matricule saisi comme nombre reste « 104215 ».
    const lire = (cle: CleColonne) => ligne.getCell(positions[cle] + 1).text.trim();
    const valeurs = { matricule: lire("matricule"), nom: lire("nom"), prenom: lire("prenom"), service: lire("service") };
    // Les lignes entièrement vides sont ignorées.
    if (Object.values(valeurs).some(Boolean)) lignes.push({ numeroLigne, ...valeurs });
  });

  if (lignes.length === 0) throw new ErreurFichierExcel("Le fichier ne contient aucune ligne de collaborateur.");
  return lignes;
}

// Modèle vide : en-têtes, largeurs de colonnes et liste des services autorisés en commentaire.
export async function genererModeleCollaborateurs(): Promise<Blob> {
  const Workbook = await chargerExcel();
  const classeur = new Workbook();
  const feuille = classeur.addWorksheet("Collaborateurs");
  feuille.columns = COLONNES.map(({ cle, entete }) => ({ header: entete, key: cle, width: cle === "service" ? 18 : 22 }));
  feuille.getRow(1).font = { bold: true };
  feuille.getCell("D1").note = `Services autorisés : ${SERVICES.join(", ")}`;
  const contenu = await classeur.xlsx.writeBuffer();
  return new Blob([contenu], { type: TYPE_XLSX });
}
