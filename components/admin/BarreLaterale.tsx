"use client";

import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { BoutonReduireSidebar } from "./BoutonReduireSidebar";
import { LienBarreLaterale } from "./LienBarreLaterale";
import { ProfilSidebar } from "./ProfilSidebar";
import { estLienActif, liensVisibles } from "./liens-admin";

interface ProprietesBarreLaterale {
  // Sur mobile, la barre est un tiroir ouvert par le menu burger.
  ouverteSurMobile: boolean;
  fermer: () => void;
  // Sur grand écran, la barre peut être réduite aux icônes.
  reduite: boolean;
  basculerReduite: () => void;
}

export function BarreLaterale({ ouverteSurMobile, fermer, reduite, basculerReduite }: ProprietesBarreLaterale) {
  const chemin = usePathname();
  const { role } = useSessionCourante();

  return (
    <aside
      id="barre-laterale-admin"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-bordure bg-surface transition-[width,translate] duration-200 ease-out motion-reduce:transition-none md:sticky md:top-0 md:h-screen md:translate-x-0 ${
        ouverteSurMobile ? "translate-x-0" : "-translate-x-full"
      } ${reduite ? "md:w-18" : ""}`}
    >
      <div
        className={`flex h-16 shrink-0 items-center justify-between gap-2 border-b border-bordure px-4 ${
          reduite ? "md:justify-center md:px-0" : ""
        }`}
      >
        <div className={`min-w-0 ${reduite ? "md:hidden" : ""}`}>
          <Logo />
        </div>
        <BoutonReduireSidebar reduite={reduite} basculer={basculerReduite} />
        <button
          type="button"
          onClick={fermer}
          aria-label="Fermer le menu"
          className="rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux md:hidden"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      {/* Pas de défilement horizontal : les infobulles de la barre réduite doivent pouvoir déborder. */}
      <nav aria-label="Navigation administrateur" className="flex-1 p-3">
        <ul className="flex flex-col gap-1">
          {liensVisibles(role).map((lien) => (
            <li key={lien.href}>
              <LienBarreLaterale
                lien={lien}
                actif={estLienActif(lien, chemin)}
                reduite={reduite}
                surClic={fermer}
              />
            </li>
          ))}
        </ul>
      </nav>

      <ProfilSidebar reduite={reduite} />
    </aside>
  );
}
