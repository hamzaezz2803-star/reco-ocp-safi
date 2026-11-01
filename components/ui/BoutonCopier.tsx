"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Bouton } from "./Bouton";

type EtatCopie = "attente" | "copie" | "echec";

// Le résultat s'affiche à côté du bouton : utilisable aussi dans une modale, où les notifications sont masquées.
export function BoutonCopier({ texte, libelle = "Copier" }: { texte: string; libelle?: string }) {
  const [etat, setEtat] = useState<EtatCopie>("attente");

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Bouton variante="secondaire" onClick={copier}>
        {etat === "copie" ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {etat === "copie" ? "Copié" : libelle}
      </Bouton>
      <span aria-live="polite" className="text-sm text-texte-secondaire">
        {etat === "echec" && "Copie impossible : sélectionnez le texte et copiez-le manuellement."}
      </span>
    </div>
  );
}
