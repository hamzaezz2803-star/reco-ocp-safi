// Générateur de rapports Excel à la charte OCP : en-tête avec logo, blocs d'informations,
// tableau mis en forme et pied de page. Utilisé par tous les exports de l'espace admin.
import type { Workbook, Worksheet } from "exceljs";
import { chargerExcel, TYPE_XLSX } from "./excel";
import * as S from "./export-excel-styles";
import { formaterDate, formaterHeure } from "./format";

const SOUS_TITRE = "OCP Safi — Reco Solde";
const MENTION_CONFIDENTIELLE = "Document confidentiel — usage interne OCP";
const HAUTEUR_LOGO_PX = 64;

export interface LigneInformation {
  libelle: string;
  valeur: string | number;
  format?: "montant";
  style?: S.StyleValeur;
}

export interface BlocInformations {
  titre: string;
  lignes: LigneInformation[];
}

export interface ColonneRapport<T> {
  entete: string;
  largeur: number;
  valeur: (ligne: T) => string | number | Date;
  format?: "montant" | "date";
  // Couleur selon la ligne (ex. Crédit en vert, Débit en rouge).
  style?: (ligne: T) => S.StyleValeur;
}

export interface RapportExcel<T> {
  titre: string;
  nomOnglet: string;
  // Blocs affichés avant le tableau : informations du collaborateur, résumé...
  blocs: BlocInformations[];
  colonnes: ColonneRapport<T>[];
  lignes: T[];
  // Lignes de total sous le tableau, valeur placée dans la colonne `colonneTotaux` (index à partir de 0).
  totaux: LigneInformation[];
  colonneTotaux: number;
  exportePar: string;
}

interface Logo {
  dataUrl: string;
  largeur: number;
  hauteur: number;
}

// Logo facultatif : s'il est introuvable ou illisible, le rapport est produit sans lui.
async function chargerLogo(): Promise<Logo | null> {
  try {
    const reponse = await fetch("/logo-ocp.png");
    if (!reponse.ok) return null;
    const image = await reponse.blob();
    const { width, height } = await createImageBitmap(image);
    const dataUrl = await new Promise<string>((resoudre, rejeter) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resoudre(String(lecteur.result));
      lecteur.onerror = () => rejeter(lecteur.error);
      lecteur.readAsDataURL(image);
    });
    return { dataUrl, largeur: width, hauteur: height };
  } catch {
    return null;
  }
}

function ajouterEntete(classeur: Workbook, feuille: Worksheet, titre: string, logo: Logo | null): number {
  if (logo) {
    const imageId = classeur.addImage({ base64: logo.dataUrl, extension: "png" });
    // Hauteur fixe, largeur calculée : les proportions du logo sont conservées.
    const largeur = Math.round((logo.largeur / logo.hauteur) * HAUTEUR_LOGO_PX);
    feuille.addImage(imageId, { tl: { col: 0.1, row: 0.1 }, ext: { width: largeur, height: HAUTEUR_LOGO_PX } });
  }
  feuille.getRow(1).height = 28;
  feuille.getRow(2).height = 20;
  feuille.getRow(3).height = 14;
  feuille.getCell("B1").value = titre;
  feuille.getCell("B1").font = S.POLICE_TITRE;
  feuille.getCell("B2").value = SOUS_TITRE;
  feuille.getCell("B2").font = S.POLICE_SOUS_TITRE;
  return 5;
}

// Bloc encadré : libellés en gras dans la colonne A, valeurs fusionnées sur les colonnes B à D.
function ajouterBloc(feuille: Worksheet, bloc: BlocInformations, ligneDepart: number): number {
  feuille.getCell(ligneDepart, 1).value = bloc.titre;
  feuille.getCell(ligneDepart, 1).font = S.POLICE_SECTION;
  bloc.lignes.forEach((information, index) => {
    const numero = ligneDepart + 1 + index;
    const libelle = feuille.getCell(numero, 1);
    libelle.value = information.libelle;
    libelle.font = { bold: true };
    feuille.mergeCells(numero, 2, numero, 4);
    const valeur = feuille.getCell(numero, 2);
    valeur.value = information.valeur;
    valeur.alignment = { horizontal: "left" };
    if (information.format === "montant") valeur.numFmt = S.FORMAT_MONTANT;
    S.appliquerStyleValeur(valeur, information.style ?? "normal");
    for (let colonne = 1; colonne <= 4; colonne++) feuille.getCell(numero, colonne).border = S.BORDURES;
  });
  return ligneDepart + bloc.lignes.length + 2;
}

function ajouterTableau<T>(feuille: Worksheet, rapport: RapportExcel<T>, ligneDepart: number): number {
  const { colonnes, lignes } = rapport;
  const entete = feuille.getRow(ligneDepart);
  colonnes.forEach((colonne, index) => {
    const cellule = entete.getCell(index + 1);
    cellule.value = colonne.entete;
    cellule.font = S.POLICE_ENTETE_TABLEAU;
    cellule.fill = S.remplissage(S.COULEURS.vertOcp);
    cellule.border = S.BORDURES;
    cellule.alignment = { horizontal: colonne.format === "montant" ? "right" : "left", vertical: "middle" };
  });
  entete.height = 20;

  lignes.forEach((ligne, position) => {
    const rangee = feuille.getRow(ligneDepart + 1 + position);
    colonnes.forEach((colonne, index) => {
      const cellule = rangee.getCell(index + 1);
      cellule.value = colonne.valeur(ligne);
      cellule.border = S.BORDURES;
      // Lignes alternées pour faciliter la lecture.
      if (position % 2 === 1) cellule.fill = S.remplissage(S.COULEURS.grisLigne);
      if (colonne.format === "montant") cellule.numFmt = S.FORMAT_MONTANT;
      if (colonne.format === "date") cellule.numFmt = S.FORMAT_DATE;
      cellule.alignment = { horizontal: colonne.format === "montant" ? "right" : "left" };
      if (colonne.style) S.appliquerStyleValeur(cellule, colonne.style(ligne));
    });
  });

  const derniereLigne = ligneDepart + lignes.length;
  // L'en-tête reste visible au défilement et se répète à l'impression ; filtre sur chaque colonne.
  feuille.views = [{ state: "frozen", ySplit: ligneDepart }];
  feuille.autoFilter = { from: { row: ligneDepart, column: 1 }, to: { row: derniereLigne, column: colonnes.length } };
  feuille.pageSetup.printTitlesRow = `${ligneDepart}:${ligneDepart}`;
  return ajouterTotaux(feuille, rapport, derniereLigne + 1);
}

function ajouterTotaux<T>(feuille: Worksheet, { totaux, colonneTotaux }: RapportExcel<T>, ligneDepart: number): number {
  totaux.forEach((total, index) => {
    const numero = ligneDepart + index;
    const libelle = feuille.getCell(numero, colonneTotaux);
    libelle.value = total.libelle;
    libelle.font = { bold: true };
    libelle.alignment = { horizontal: "right" };
    const valeur = feuille.getCell(numero, colonneTotaux + 1);
    valeur.value = total.valeur;
    valeur.font = { bold: true };
    if (total.format === "montant") valeur.numFmt = S.FORMAT_MONTANT;
    S.appliquerStyleValeur(valeur, total.style ?? "normal");
    valeur.border = S.BORDURES;
  });
  return ligneDepart + totaux.length + 1;
}

function ajouterPiedDePage(feuille: Worksheet, exportePar: string, ligneDepart: number): void {
  const maintenant = new Date();
  feuille.getCell(ligneDepart, 1).value =
    `Exporté le ${formaterDate(maintenant)} à ${formaterHeure(maintenant)} par ${exportePar}`;
  feuille.getCell(ligneDepart + 1, 1).value = MENTION_CONFIDENTIELLE;
  feuille.getCell(ligneDepart, 1).font = S.POLICE_DISCRETE;
  feuille.getCell(ligneDepart + 1, 1).font = S.POLICE_DISCRETE;
  // Pied de page imprimé sur chaque page : mention à gauche, numéro de page à droite.
  feuille.headerFooter.oddFooter = `&L&8${MENTION_CONFIDENTIELLE}&R&8Page &P sur &N`;
}

export async function genererRapportExcel<T>(rapport: RapportExcel<T>): Promise<Blob> {
  const [Workbook, logo] = await Promise.all([chargerExcel(), chargerLogo()]);
  const classeur = new Workbook();
  const feuille = classeur.addWorksheet(rapport.nomOnglet, {
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  feuille.columns = rapport.colonnes.map((colonne) => ({ width: colonne.largeur }));

  let ligne = ajouterEntete(classeur, feuille, rapport.titre, logo);
  for (const bloc of rapport.blocs) ligne = ajouterBloc(feuille, bloc, ligne);
  ligne = ajouterTableau(feuille, rapport, ligne);
  ajouterPiedDePage(feuille, rapport.exportePar, ligne);

  return new Blob([await classeur.xlsx.writeBuffer()], { type: TYPE_XLSX });
}
