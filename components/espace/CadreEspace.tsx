"use client";

import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FournisseurNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { NavigationEspace } from "./NavigationEspace";

function BoutonQuitter() {
  const { deconnecter, enCours } = useDeconnexion();
  return (
    <button
      type="button"
      onClick={deconnecter}
      disabled={enCours}
      aria-label="Se déconnecter"
      title="Se déconnecter"
      className="flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire disabled:opacity-60 sm:border sm:border-bordure sm:px-3"
    >
      <LogOut className="size-5 sm:size-4" aria-hidden />
      <span className="hidden sm:inline">Déconnexion</span>
    </button>
  );
}

// Structure de l'espace collaborateur : en-tête, contenu centré et navigation (en bas sur mobile).
export function CadreEspace({ children }: { children: ReactNode }) {
  const { prenom, nom } = useSessionCourante();

  return (
    <FournisseurNotifications>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-bordure bg-surface">
          <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
            {/* Sur mobile, logo seul : la place va au prénom et aux boutons. */}
            <div className="sm:hidden">
              <Logo compact />
            </div>
            <div className="hidden sm:block">
              <Logo />
            </div>
            <div className="flex flex-1 justify-center">
              <NavigationEspace position="haut" />
            </div>
            <span className="max-w-32 truncate text-sm font-medium text-texte">{prenom ?? nom}</span>
            <ThemeToggle />
            <BoutonQuitter />
          </div>
        </header>
        {/* Marge basse sur mobile : le contenu ne passe pas sous la barre de navigation. */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 md:pb-10">{children}</main>
        <NavigationEspace position="bas" />
      </div>
    </FournisseurNotifications>
  );
}
