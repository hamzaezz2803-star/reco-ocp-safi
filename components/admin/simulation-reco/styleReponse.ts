import { CircleAlert, CircleCheck, CircleX, type LucideIcon } from "lucide-react";
import type { NatureReponse } from "@/lib/simulation-reco";

interface StyleReponse {
  icone: LucideIcon;
  libelle: string;
  carte: string;
  badge: string;
}

// Vert : crédité ; orange : doublon ignoré ; rouge : refusé. Toujours avec icône et libellé.
export const STYLES_REPONSE: Record<NatureReponse, StyleReponse> = {
  succes: {
    icone: CircleCheck,
    libelle: "Crédité",
    carte: "border-primaire bg-primaire-doux",
    badge: "bg-primaire-doux text-primaire",
  },
  dejaTraite: {
    icone: CircleAlert,
    libelle: "Déjà traité",
    carte: "border-avertissement-bordure bg-avertissement-fond",
    badge: "bg-avertissement-fond text-avertissement",
  },
  erreur: {
    icone: CircleX,
    libelle: "Refusé",
    carte: "border-erreur-bordure bg-erreur-fond",
    badge: "bg-erreur-fond text-erreur",
  },
};
