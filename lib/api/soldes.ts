import type { Solde } from "@/types";
import { exigerAdmin } from "./acces";
import { ErreurApi } from "./erreurs";
import { attendre } from "./outils";
import { lireDonnees, type Donnees } from "./stockage";

export function trouverSolde(donnees: Donnees, matricule: string): Solde {
  const solde = donnees.soldes.find((s) => s.matricule === matricule);
  if (solde === undefined) throw new ErreurApi("MATRICULE_INCONNU");
  return solde;
}

export async function getSoldes(): Promise<Solde[]> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return donnees.soldes;
}

export async function getSolde(matricule: string): Promise<Solde> {
  await attendre();
  const donnees = lireDonnees();
  exigerAdmin(donnees);
  return trouverSolde(donnees, matricule);
}
