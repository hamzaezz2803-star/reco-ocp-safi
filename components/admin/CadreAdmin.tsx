"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSidebarReduite } from "@/lib/useSidebarReduite";
import { FournisseurNotifications } from "@/components/ui/notifications/ContexteNotifications";
import { BarreLaterale } from "./BarreLaterale";
import { EnTete } from "./EnTete";

// Structure commune des pages admin : barre latérale à gauche, en-tête et contenu à droite.
export function CadreAdmin({ children }: { children: ReactNode }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const { reduite, basculerReduite } = useSidebarReduite();
  const fermerMenu = () => setMenuOuvert(false);

  // La touche Échap ferme le menu mobile.
  useEffect(() => {
    if (!menuOuvert) return;
    const surTouche = (evenement: KeyboardEvent) => {
      if (evenement.key === "Escape") setMenuOuvert(false);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [menuOuvert]);

  return (
    <FournisseurNotifications>
      <div className="flex min-h-screen flex-1">
        <BarreLaterale
          ouverteSurMobile={menuOuvert}
          fermer={fermerMenu}
          reduite={reduite}
          basculerReduite={basculerReduite}
        />
        {menuOuvert && (
          <div aria-hidden className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={fermerMenu} />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <EnTete menuOuvert={menuOuvert} ouvrirMenu={() => setMenuOuvert(true)} />
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </FournisseurNotifications>
  );
}
