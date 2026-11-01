"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { MenuProfil } from "./MenuProfil";
import { libelleRole } from "./liens-admin";

// Bas de la barre latérale : avatar, nom et rôle ; un clic ouvre le menu du compte.
// Barre réduite (bureau) : seul l'avatar reste visible.
export function ProfilSidebar({ reduite }: { reduite: boolean }) {
  const { nom, role } = useSessionCourante();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const conteneur = useRef<HTMLDivElement>(null);

  // Clic en dehors ou touche Échap : le menu se ferme.
  useEffect(() => {
    if (!menuOuvert) return;
    const surClic = (evenement: MouseEvent) => {
      if (!conteneur.current?.contains(evenement.target as Node)) setMenuOuvert(false);
    };
    const surTouche = (evenement: KeyboardEvent) => {
      if (evenement.key === "Escape") setMenuOuvert(false);
    };
    document.addEventListener("mousedown", surClic);
    document.addEventListener("keydown", surTouche);
    return () => {
      document.removeEventListener("mousedown", surClic);
      document.removeEventListener("keydown", surTouche);
    };
  }, [menuOuvert]);

  return (
    <div ref={conteneur} className="relative shrink-0 border-t border-bordure p-3">
      {menuOuvert && <MenuProfil reduite={reduite} fermer={() => setMenuOuvert(false)} />}
      <button
        type="button"
        onClick={() => setMenuOuvert((ouvert) => !ouvert)}
        aria-haspopup="menu"
        aria-expanded={menuOuvert}
        aria-label={`Menu du compte de ${nom}`}
        title={reduite ? nom : undefined}
        className={`flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-primaire-doux focus-visible:outline-2 focus-visible:outline-primaire ${
          reduite ? "md:justify-center md:p-1" : ""
        }`}
      >
        <Avatar nom={nom} />
        <span className={`min-w-0 flex-1 leading-tight ${reduite ? "md:hidden" : ""}`}>
          <span className="block truncate text-sm font-medium text-texte">{nom}</span>
          <span className="block truncate text-xs text-texte-secondaire">{libelleRole(role)}</span>
        </span>
        <ChevronsUpDown className={`size-4 shrink-0 text-texte-secondaire ${reduite ? "md:hidden" : ""}`} aria-hidden />
      </button>
    </div>
  );
}
