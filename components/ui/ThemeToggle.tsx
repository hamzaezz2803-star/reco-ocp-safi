"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/useTheme";

export function ThemeToggle() {
  const { theme, basculerTheme } = useTheme();
  const libelle = theme === "sombre" ? "Activer le thème clair" : "Activer le thème sombre";
  const Icone = theme === "sombre" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={basculerTheme}
      aria-label={libelle}
      title={libelle}
      className="rounded-lg p-2 text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
    >
      <Icone className="size-5" aria-hidden />
    </button>
  );
}
