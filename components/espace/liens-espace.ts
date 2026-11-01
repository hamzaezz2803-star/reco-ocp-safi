import { House, ReceiptText, UserRound, type LucideIcon } from "lucide-react";

export interface LienEspace {
  libelle: string;
  href: string;
  icone: LucideIcon;
}

export const LIENS_ESPACE: LienEspace[] = [
  { libelle: "Accueil", href: "/espace", icone: House },
  { libelle: "Historique", href: "/espace/historique", icone: ReceiptText },
  { libelle: "Profil", href: "/espace/profil", icone: UserRound },
];

// L'accueil n'est actif que sur /espace exactement ; les autres couvrent aussi leurs sous-pages.
export function estLienEspaceActif(lien: LienEspace, chemin: string): boolean {
  if (lien.href === "/espace") return chemin === "/espace";
  return chemin === lien.href || chemin.startsWith(`${lien.href}/`);
}
