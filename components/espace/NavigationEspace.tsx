"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { estLienEspaceActif, LIENS_ESPACE } from "./liens-espace";

// Mobile : barre fixe en bas de l'écran, à portée du pouce. Ordinateur : onglets dans l'en-tête.
export function NavigationEspace({ position }: { position: "bas" | "haut" }) {
  const chemin = usePathname();

  if (position === "haut") {
    return (
      <nav aria-label="Navigation de mon espace" className="hidden md:block">
        <ul className="flex gap-1">
          {LIENS_ESPACE.map((lien) => {
            const actif = estLienEspaceActif(lien, chemin);
            const Icone = lien.icone;
            return (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  aria-current={actif ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primaire ${
                    actif ? "bg-primaire-doux text-primaire" : "text-texte-secondaire hover:bg-primaire-doux hover:text-texte"
                  }`}
                >
                  <Icone className="size-4" aria-hidden />
                  {lien.libelle}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigation de mon espace"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-bordure bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {LIENS_ESPACE.map((lien) => {
          const actif = estLienEspaceActif(lien, chemin);
          const Icone = lien.icone;
          return (
            <li key={lien.href}>
              <Link
                href={lien.href}
                aria-current={actif ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primaire ${
                  actif ? "text-primaire" : "text-texte-secondaire"
                }`}
              >
                <Icone className="size-5" aria-hidden />
                {lien.libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
