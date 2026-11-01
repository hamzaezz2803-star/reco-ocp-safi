import { SearchX } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { EtatVide } from "@/components/ui/EtatVide";
import type { ResultatRecherche } from "./useResultatsRecherche";

interface ProprietesListeResultats {
  id: string;
  resultats: ResultatRecherche[];
  idActif?: string;
  chargement: boolean;
  survoler: (id: string) => void;
  choisir: (resultat: ResultatRecherche) => void;
}

function Contenu({ resultat }: { resultat: ResultatRecherche }) {
  if (resultat.type === "page") {
    const Icone = resultat.lien.icone;
    return (
      <>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-fond">
          <Icone className="size-4" aria-hidden />
        </span>
        <span className="flex-1">{resultat.lien.libelle}</span>
        <span className="text-xs text-texte-secondaire">Page</span>
      </>
    );
  }
  const { prenom, nom, matricule, service } = resultat.collaborateur;
  return (
    <>
      <Avatar nom={`${prenom} ${nom}`} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-medium">
          {prenom} {nom}
        </span>
        <span className="block text-xs text-texte-secondaire">
          {matricule} · {service}
        </span>
      </span>
      <span className="text-xs text-texte-secondaire">Collaborateur</span>
    </>
  );
}

// Liste des résultats : l'élément actif (clavier ou souris) est surligné et annoncé.
export function ListeResultats({ id, resultats, idActif, chargement, survoler, choisir }: ProprietesListeResultats) {
  if (resultats.length === 0) {
    return chargement ? (
      <p role="status" className="py-6 text-center text-sm text-texte-secondaire">
        Recherche en cours...
      </p>
    ) : (
      <EtatVide icone={SearchX} message="Aucun collaborateur ni aucune page ne correspond à votre recherche." />
    );
  }

  return (
    <ul id={id} role="listbox" aria-label="Résultats" className="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
      {resultats.map((resultat) => {
        const actif = resultat.id === idActif;
        return (
          <li
            key={resultat.id}
            id={resultat.id}
            role="option"
            aria-selected={actif}
            onMouseMove={() => survoler(resultat.id)}
            onClick={() => choisir(resultat)}
            className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-texte ${
              actif ? "bg-primaire-doux" : ""
            }`}
          >
            <Contenu resultat={resultat} />
          </li>
        );
      })}
    </ul>
  );
}
