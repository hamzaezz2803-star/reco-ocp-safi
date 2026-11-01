"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { Modale } from "@/components/ui/Modale";
import { useSessionCourante } from "@/components/protection/ContexteSession";
import { cheminCollaborateur } from "@/components/admin/collaborateurs/colonnesCollaborateurs";
import { ListeResultats } from "./ListeResultats";
import { useResultatsRecherche, type ResultatRecherche } from "./useResultatsRecherche";

const ID_LISTE = "recherche-rapide-resultats";

function destination(resultat: ResultatRecherche): string {
  return resultat.type === "page" ? resultat.lien.href : cheminCollaborateur(resultat.collaborateur.matricule);
}

// Ctrl + K (ou Cmd + K sur Mac) ou bouton de l'en-tête : recherche d'un collaborateur ou d'une page.
// Clavier : flèches pour choisir, Entrée pour ouvrir, Échap pour fermer (géré par la modale).
export function RechercheRapide() {
  const router = useRouter();
  const { role } = useSessionCourante();
  const [ouverte, setOuverte] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [indexActif, setIndexActif] = useState(0);
  const { resultats, chargement } = useResultatsRecherche(ouverte, saisie, role);

  useEffect(() => {
    const surTouche = (evenement: globalThis.KeyboardEvent) => {
      if ((evenement.ctrlKey || evenement.metaKey) && evenement.key.toLowerCase() === "k") {
        evenement.preventDefault();
        setOuverte(true);
      }
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  function fermer() {
    setOuverte(false);
    setSaisie("");
    setIndexActif(0);
  }

  function ouvrir(resultat: ResultatRecherche) {
    fermer();
    router.push(destination(resultat));
  }

  function surToucheChamp(evenement: KeyboardEvent<HTMLInputElement>) {
    if (resultats.length === 0) return;
    if (evenement.key === "ArrowDown" || evenement.key === "ArrowUp") {
      evenement.preventDefault();
      const pas = evenement.key === "ArrowDown" ? 1 : -1;
      setIndexActif((index) => (index + pas + resultats.length) % resultats.length);
    }
    if (evenement.key === "Enter") {
      evenement.preventDefault();
      ouvrir(resultats[Math.min(indexActif, resultats.length - 1)]);
    }
  }

  const actif = resultats[Math.min(indexActif, resultats.length - 1)];

  return (
    <>
      <button
        type="button"
        onClick={() => setOuverte(true)}
        aria-label="Recherche rapide (Ctrl + K)"
        title="Recherche rapide (Ctrl + K)"
        className="flex items-center gap-2 rounded-lg p-2 text-sm text-texte-secondaire hover:bg-primaire-doux hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire lg:min-w-56 lg:border lg:border-bordure lg:px-3"
      >
        <Search className="size-5 lg:size-4" aria-hidden />
        <span className="hidden flex-1 text-left lg:inline">Rechercher...</span>
        <kbd className="hidden rounded border border-bordure px-1.5 font-sans text-xs lg:inline">Ctrl K</kbd>
      </button>

      {ouverte && (
        <Modale ouverte titre="Recherche rapide" fermer={fermer}>
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texte-secondaire" aria-hidden />
              <input
                type="text"
                role="combobox"
                aria-label="Rechercher un collaborateur ou une page"
                aria-expanded={resultats.length > 0}
                aria-controls={ID_LISTE}
                aria-activedescendant={actif?.id}
                aria-autocomplete="list"
                value={saisie}
                onChange={(evenement) => {
                  setSaisie(evenement.target.value);
                  setIndexActif(0);
                }}
                onKeyDown={surToucheChamp}
                placeholder="Matricule, nom ou page..."
                autoComplete="off"
                className="w-full rounded-lg border border-bordure bg-surface py-2.5 pl-9 pr-3 text-base text-texte placeholder:text-texte-secondaire focus:border-primaire focus:outline-2 focus:outline-primaire/30"
              />
            </div>
            <ListeResultats
              id={ID_LISTE}
              resultats={resultats}
              idActif={actif?.id}
              chargement={chargement && saisie.trim() !== ""}
              survoler={(id) => setIndexActif(resultats.findIndex((r) => r.id === id))}
              choisir={ouvrir}
            />
            <p className="flex items-center gap-3 text-xs text-texte-secondaire">
              <span>↑ ↓ pour choisir</span>
              <span className="inline-flex items-center gap-1">
                <CornerDownLeft className="size-3.5" aria-hidden /> pour ouvrir
              </span>
              <span>Échap pour fermer</span>
            </p>
          </div>
        </Modale>
      )}
    </>
  );
}
