"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import type { PreferenceTheme } from "@/lib/theme";
import { useTheme } from "@/lib/useTheme";
import { Carte } from "@/components/ui/Carte";

const OPTIONS: { valeur: PreferenceTheme; libelle: string; description: string; icone: LucideIcon }[] = [
  { valeur: "clair", libelle: "Clair", description: "Toujours en clair", icone: Sun },
  { valeur: "sombre", libelle: "Sombre", description: "Toujours en sombre", icone: Moon },
  { valeur: "systeme", libelle: "Système", description: "Suit le réglage de l'appareil", icone: Monitor },
];

export function CarteApparence() {
  const { preference, definirPreference } = useTheme();

  return (
    <Carte titre="Apparence">
      <fieldset>
        <legend className="mb-3 text-sm text-texte-secondaire">Thème de l&apos;interface</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {OPTIONS.map(({ valeur, libelle, description, icone: Icone }) => {
            const choisi = preference === valeur;
            return (
              <label
                key={valeur}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primaire ${
                  choisi ? "border-primaire bg-primaire-doux" : "border-bordure hover:bg-primaire-doux"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={valeur}
                  checked={choisi}
                  onChange={() => definirPreference(valeur)}
                  className="sr-only"
                />
                <Icone className={`size-5 shrink-0 ${choisi ? "text-primaire" : "text-texte-secondaire"}`} aria-hidden />
                <span className="leading-tight">
                  <span className="block text-sm font-medium text-texte">{libelle}</span>
                  <span className="block text-xs text-texte-secondaire">{description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </Carte>
  );
}
