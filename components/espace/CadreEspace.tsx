"use client";

import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FournisseurNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { NavigationEspace } from "./NavigationEspace";

// `avecTexte` : libellé visible (barre latérale) ; sinon icône seule (en-tête mobile).
function BoutonQuitter({ avecTexte }: { avecTexte: boolean }) {
  const { deconnecter, enCours } = useDeconnexion();
  return (
    <button
      type="button"
      onClick={deconnecter}
      disabled={enCours}
      aria-label="Se déconnecter"
      title="Se déconnecter"
      className={`flex items-center gap-2 rounded-lg p-2 text-sm font-medium text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire disabled:opacity-60 ${
        avecTexte ? "w-full border border-bordure px-3" : ""
      }`}
    >
      <LogOut className={avecTexte ? "size-4" : "size-5"} aria-hidden />
      {avecTexte && "Déconnexion"}
    </button>
  );
}

// Ordinateur : barre latérale avec logo, navigation, puis le compte en bas.
function BarreLateraleEspace({ nomAffiche }: { nomAffiche: string }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-bordure bg-surface md:flex">
      <div className="flex h-16 shrink-0 items-center border-b border-bordure px-4">
        <Logo />
      </div>
      <div className="flex-1 p-3">
        <NavigationEspace position="laterale" />
      </div>
      <div className="flex flex-col gap-3 border-t border-bordure p-3">
        <div className="flex items-center gap-3">
          <Avatar nom={nomAffiche} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-texte">{nomAffiche}</span>
          <ThemeToggle />
        </div>
        <BoutonQuitter avecTexte />
      </div>
    </aside>
  );
}

// Mobile : en-tête compact ; la navigation est dans la barre du bas.
function EnTeteMobile({ prenom }: { prenom: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-bordure bg-surface md:hidden">
      <div className="flex h-16 items-center gap-3 px-4">
        <Logo compact />
        <span className="ml-auto max-w-32 truncate text-sm font-medium text-texte">{prenom}</span>
        <ThemeToggle />
        <BoutonQuitter avecTexte={false} />
      </div>
    </header>
  );
}

// Structure de l'espace collaborateur : barre latérale sur ordinateur, barre du bas sur mobile.
export function CadreEspace({ children }: { children: ReactNode }) {
  const { prenom, nom } = useSessionCourante();

  return (
    <FournisseurNotifications>
      <div className="flex min-h-screen flex-1">
        <BarreLateraleEspace nomAffiche={nom} />
        <div className="flex min-w-0 flex-1 flex-col">
          <EnTeteMobile prenom={prenom ?? nom} />
          {/* Marge basse sur mobile : le contenu ne passe pas sous la barre de navigation. */}
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">{children}</main>
        </div>
        <NavigationEspace position="bas" />
      </div>
    </FournisseurNotifications>
  );
}
