"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IdCard, ShieldCheck, type LucideIcon } from "lucide-react";
import type { TypeSession } from "@/types";
import { getSession, loginAdmin, loginCollaborateur } from "@/lib/api";
import { cheminAccueil, cheminApresConnexion } from "@/lib/navigation";
import { Logo } from "@/components/ui/Logo";
import { BandeauDeconnexion } from "./BandeauDeconnexion";
import { FormulaireConnexion } from "./FormulaireConnexion";

interface Onglet {
  type: TypeSession;
  libelle: string;
  icone: LucideIcon;
}

const ONGLETS: Onglet[] = [
  { type: "admin", libelle: "Administrateur", icone: ShieldCheck },
  { type: "collaborateur", libelle: "Collaborateur", icone: IdCard },
];

export function PageConnexion() {
  const router = useRouter();
  // Les collaborateurs sont les plus nombreux : leur onglet est ouvert par défaut.
  const [ongletActif, setOngletActif] = useState<TypeSession>("collaborateur");

  // Une personne déjà connectée est renvoyée directement vers son espace.
  useEffect(() => {
    let annule = false;
    getSession().then((session) => {
      if (!annule && session) router.replace(cheminAccueil(session));
    });
    return () => {
      annule = true;
    };
  }, [router]);

  async function connecterAdmin(email: string, motDePasse: string) {
    router.replace(cheminApresConnexion(await loginAdmin(email, motDePasse)));
  }

  async function connecterCollaborateur(matricule: string, motDePasse: string) {
    router.replace(cheminApresConnexion(await loginCollaborateur(matricule, motDePasse)));
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold text-texte">Connexion à votre porte-monnaie</h1>
        <p className="mt-2 text-sm text-texte-secondaire">
          Consultez votre solde en MAD, ou gérez les soldes des collaborateurs d&apos;OCP Safi.
        </p>
        <Suspense fallback={null}>
          <BandeauDeconnexion />
        </Suspense>

        <div className="mt-6 rounded-xl border border-bordure bg-surface p-5 shadow-sm sm:p-6">
          <div role="tablist" aria-label="Type de compte" className="grid grid-cols-2 gap-1 rounded-lg bg-fond p-1">
            {ONGLETS.map(({ type, libelle, icone: Icone }) => {
              const actif = type === ongletActif;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  id={`onglet-${type}`}
                  aria-selected={actif}
                  aria-controls={`panneau-${type}`}
                  onClick={() => setOngletActif(type)}
                  className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primaire ${
                    actif ? "bg-surface text-primaire shadow-sm" : "text-texte-secondaire hover:text-texte"
                  }`}
                >
                  <Icone className="size-4" aria-hidden />
                  {libelle}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id={`panneau-${ongletActif}`} aria-labelledby={`onglet-${ongletActif}`} className="mt-6">
            {ongletActif === "collaborateur" ? (
              <FormulaireConnexion
                key="collaborateur"
                prefixeId="collaborateur"
                identifiant={{
                  libelle: "Matricule",
                  type: "text",
                  autoComplete: "username",
                  placeholder: "Ex. 104215",
                  inputMode: "numeric",
                }}
                seConnecter={connecterCollaborateur}
              />
            ) : (
              <FormulaireConnexion
                key="admin"
                prefixeId="admin"
                identifiant={{
                  libelle: "Adresse e-mail",
                  type: "email",
                  autoComplete: "username",
                  placeholder: "prenom.nom@ocp.ma",
                  inputMode: "email",
                }}
                seConnecter={connecterAdmin}
              />
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-texte-secondaire">
          Première connexion collaborateur : votre mot de passe est votre matricule.
        </p>
      </div>
    </main>
  );
}
