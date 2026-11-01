"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ChampTexte } from "./ChampTexte";

interface ProprietesChampMotDePasse extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  id: string;
  libelle: string;
  erreur?: string;
}

export function ChampMotDePasse(proprietes: ProprietesChampMotDePasse) {
  const [visible, setVisible] = useState(false);
  const libelleBouton = visible ? "Masquer le mot de passe" : "Afficher le mot de passe";
  const Icone = visible ? EyeOff : Eye;

  return (
    <ChampTexte
      {...proprietes}
      type={visible ? "text" : "password"}
      accessoire={
        <button
          type="button"
          onClick={() => setVisible((actuel) => !actuel)}
          aria-label={libelleBouton}
          title={libelleBouton}
          aria-pressed={visible}
          className="rounded-md p-2 text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
        >
          <Icone className="size-5" aria-hidden />
        </button>
      }
    />
  );
}
