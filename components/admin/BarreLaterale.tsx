"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { estLienActif, liensVisibles } from "./liens-admin";

interface ProprietesBarreLaterale {
  // Sur mobile, la barre est un tiroir ouvert par le menu burger.
  ouverteSurMobile: boolean;
  fermer: () => void;
}

export function BarreLaterale({ ouverteSurMobile, fermer }: ProprietesBarreLaterale) {
  const chemin = usePathname();
  const { role } = useSessionCourante();

  return (
    <aside
      id="barre-laterale-admin"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-bordure bg-surface transition-transform motion-reduce:transition-none md:sticky md:top-0 md:h-screen md:translate-x-0 ${
        ouverteSurMobile ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-bordure px-4">
        <Logo />
        <button
          type="button"
          onClick={fermer}
          aria-label="Fermer le menu"
          className="rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux md:hidden"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <nav aria-label="Navigation administrateur" className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-1">
          {liensVisibles(role).map((lien) => {
            const actif = estLienActif(lien, chemin);
            const Icone = lien.icone;
            return (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  onClick={fermer}
                  aria-current={actif ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primaire ${
                    actif
                      ? "bg-primaire-doux text-primaire"
                      : "text-texte-secondaire hover:bg-primaire-doux hover:text-texte"
                  }`}
                >
                  <Icone className="size-5 shrink-0" aria-hidden />
                  {lien.libelle}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
