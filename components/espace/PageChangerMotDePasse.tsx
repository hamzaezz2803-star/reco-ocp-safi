"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, LogOut } from "lucide-react";
import { changerMotDePasse, estErreurApi } from "@/lib/api";
import { CHEMIN_ESPACE, messageErreur } from "@/lib/navigation";
import { useDeconnexion } from "@/lib/useDeconnexion";
import { FormulaireMotDePasse, type ResultatChangement } from "@/components/ui/FormulaireMotDePasse";
import { Logo } from "@/components/ui/Logo";
import { MessageErreur } from "@/components/ui/MessageErreur";
import { useMiseAJourSession, useSessionCourante } from "@/components/protection/ContexteSession";

// Laisse le temps de lire le message de succès avant d'arriver dans l'espace.
const DELAI_REDIRECTION_MS = 1500;

function LienDeconnexion() {
  const { deconnecter, enCours } = useDeconnexion();
  return (
    <button
      type="button"
      onClick={deconnecter}
      disabled={enCours}
      className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire disabled:opacity-60"
    >
      <LogOut className="size-4" aria-hidden />
      {enCours ? "Déconnexion..." : "Se déconnecter"}
    </button>
  );
}

export function PageChangerMotDePasse() {
  const router = useRouter();
  const session = useSessionCourante();
  const mettreAJourSession = useMiseAJourSession();
  const [termine, setTermine] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const prenom = session.prenom ?? session.nom.split(" ")[0];

  // Après le succès : la session est libérée (plus d'obligation), puis direction l'espace.
  useEffect(() => {
    if (!termine) return;
    const minuteur = setTimeout(() => {
      mettreAJourSession({ ...session, doitChangerMotDePasse: false });
      router.replace(CHEMIN_ESPACE);
    }, DELAI_REDIRECTION_MS);
    return () => clearTimeout(minuteur);
  }, [termine, session, mettreAJourSession, router]);

  async function changer(ancien: string, nouveau: string): Promise<ResultatChangement> {
    setErreur(null);
    try {
      await changerMotDePasse(ancien, nouveau);
      return { reussi: true };
    } catch (exception) {
      if (estErreurApi(exception) && exception.code === "MOT_DE_PASSE_INCORRECT") {
        return { reussi: false, erreurAncien: "Mot de passe actuel incorrect. À la première connexion, c'est votre matricule." };
      }
      setErreur(messageErreur(exception));
      return { reussi: false };
    }
  }

  return (
    <main className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <LienDeconnexion />
        </div>

        <div className="mt-8 rounded-xl border border-bordure bg-surface p-5 shadow-sm sm:p-6">
          {termine ? (
            <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
              <CircleCheck className="size-10 text-primaire" aria-hidden />
              <h1 className="text-xl font-semibold text-texte">Mot de passe modifié</h1>
              <p className="text-sm text-texte-secondaire">Votre compte est sécurisé. Redirection vers votre espace...</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold text-texte">Bienvenue {prenom} !</h1>
              <p className="mt-2 text-sm text-texte-secondaire">
                Pour sécuriser votre compte, choisissez un nouveau mot de passe.
              </p>
              {erreur && (
                <div className="mt-4">
                  <MessageErreur message={erreur} />
                </div>
              )}
              <div className="mt-6">
                <FormulaireMotDePasse
                  prefixeId="premier-mot-de-passe"
                  libelleAncien="Mot de passe actuel"
                  aideAncien="À la première connexion, c'est votre matricule."
                  interdit={{ valeur: session.id, libelle: "votre matricule" }}
                  libelleBouton="Valider"
                  changer={changer}
                  apresSucces={() => setTermine(true)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
