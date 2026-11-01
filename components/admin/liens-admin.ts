import {
  ArrowLeftRight,
  LayoutDashboard,
  RadioTower,
  Settings,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { RoleAdmin } from "@/types";

export interface LienAdmin {
  libelle: string;
  href: string;
  icone: LucideIcon;
  superAdminSeulement?: boolean;
}

// Source unique du menu admin : sert à la barre latérale et au titre de l'en-tête.
export const LIENS_ADMIN: LienAdmin[] = [
  { libelle: "Tableau de bord", href: "/admin", icone: LayoutDashboard },
  { libelle: "Collaborateurs", href: "/admin/collaborateurs", icone: Users },
  { libelle: "Soldes", href: "/admin/soldes", icone: Wallet },
  { libelle: "Transactions", href: "/admin/transactions", icone: ArrowLeftRight },
  { libelle: "Simulation RECO", href: "/admin/simulation-reco", icone: RadioTower },
  { libelle: "Utilisateurs", href: "/admin/utilisateurs", icone: UserCog, superAdminSeulement: true },
  { libelle: "Paramètres", href: "/admin/parametres", icone: Settings },
];

export function liensVisibles(role: RoleAdmin | undefined): LienAdmin[] {
  return LIENS_ADMIN.filter((lien) => !lien.superAdminSeulement || role === "super_admin");
}

// Le tableau de bord n'est actif que sur /admin exactement ; les autres couvrent aussi leurs sous-pages.
export function estLienActif(lien: LienAdmin, chemin: string): boolean {
  if (lien.href === "/admin") return chemin === "/admin";
  return chemin === lien.href || chemin.startsWith(`${lien.href}/`);
}

export function titrePage(chemin: string): string {
  return LIENS_ADMIN.find((lien) => estLienActif(lien, chemin))?.libelle ?? "Administration";
}

export function libelleRole(role: RoleAdmin | undefined): string {
  return role === "super_admin" ? "Super administrateur" : "Administrateur";
}
