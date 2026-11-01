"use client";

import { useState, type FormEvent } from "react";
import { Bouton } from "@/components/ui/Bouton";
import { ChampMotDePasse } from "@/components/ui/ChampMotDePasse";
import { ChampTexte } from "@/components/ui/ChampTexte";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { messageErreur } from "@/lib/navigation";

interface ChampIdentifiant {
  libelle: string;
  type: "email" | "text";
  autoComplete: string;
  placeholder: string;
  inputMode?: "email" | "numeric";
}

interface ProprietesFormulaireConnexion {
  prefixeId: string;
  identifiant: ChampIdentifiant;
  // Doit rediriger en cas de succès ; une erreur levée est affichée sous le formulaire.
  seConnecter: (identifiant: string, motDePasse: string) => Promise<void>;
}

// Formulaire commun aux deux onglets : seul le champ identifiant change.
export function FormulaireConnexion({ prefixeId, identifiant, seConnecter }: ProprietesFormulaireConnexion) {
  const [valeurIdentifiant, setValeurIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (!valeurIdentifiant.trim() || !motDePasse) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }

    setErreur(null);
    setChargement(true);
    try {
      await seConnecter(valeurIdentifiant, motDePasse);
      // En cas de succès, le bouton reste désactivé jusqu'à la redirection.
    } catch (exception) {
      setErreur(messageErreur(exception));
      setChargement(false);
    }
  }

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-4">
      <ChampTexte
        id={`${prefixeId}-identifiant`}
        libelle={identifiant.libelle}
        type={identifiant.type}
        autoComplete={identifiant.autoComplete}
        placeholder={identifiant.placeholder}
        inputMode={identifiant.inputMode}
        value={valeurIdentifiant}
        onChange={(evenement) => setValeurIdentifiant(evenement.target.value)}
        disabled={chargement}
        required
      />
      <ChampMotDePasse
        id={`${prefixeId}-mot-de-passe`}
        libelle="Mot de passe"
        autoComplete="current-password"
        value={motDePasse}
        onChange={(evenement) => setMotDePasse(evenement.target.value)}
        disabled={chargement}
        required
      />
      {erreur && <MessageErreur message={erreur} />}
      <Bouton type="submit" chargement={chargement} className="mt-2 w-full">
        {chargement ? "Connexion en cours..." : "Se connecter"}
      </Bouton>
    </form>
  );
}
