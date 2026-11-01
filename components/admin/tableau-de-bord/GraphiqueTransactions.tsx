"use client";

import { ChartColumn } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ActiviteJour } from "@/types";
import { formaterJourCourt, formaterMontantCompact } from "@/lib/format";
import { Carte } from "@/components/ui/Carte";
import { EtatVide } from "@/components/ui/EtatVide";
import { Squelette } from "@/components/ui/Squelette";
import { InfobulleJour, type PointGraphique } from "./InfobulleJour";
import { TableauActivite } from "./TableauActivite";

const HAUTEUR_GRAPHIQUE = 280;

// Les couleurs viennent des variables CSS : elles suivent le thème clair / sombre.
const SERIES = [
  { cle: "credits", libelle: "Rechargements", couleur: "var(--graphique-credit)" },
  { cle: "debits", libelle: "Débits", couleur: "var(--graphique-debit)" },
] as const;

function versPoints(activite: ActiviteJour[]): PointGraphique[] {
  return activite.map(({ jour, credits, debits }) => ({
    jour,
    credits: credits.montant,
    debits: debits.montant,
    nombreCredits: credits.nombre,
    nombreDebits: debits.nombre,
  }));
}

function Legende() {
  return (
    <ul className="flex flex-wrap gap-4 text-sm text-texte-secondaire">
      {SERIES.map((serie) => (
        <li key={serie.cle} className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm" style={{ backgroundColor: serie.couleur }} />
          {serie.libelle}
        </li>
      ))}
    </ul>
  );
}

interface ProprietesGraphiqueTransactions {
  activite: ActiviteJour[];
  chargement: boolean;
}

export function GraphiqueTransactions({ activite, chargement }: ProprietesGraphiqueTransactions) {
  const estVide = activite.every((jour) => jour.credits.nombre === 0 && jour.debits.nombre === 0);

  return (
    <Carte titre="Rechargements et débits des 7 derniers jours" action={!chargement && !estVide && <Legende />}>
      {chargement ? (
        <Squelette className="h-70 w-full" />
      ) : estVide ? (
        <EtatVide icone={ChartColumn} message="Aucune opération sur les 7 derniers jours." />
      ) : (
        <>
          {/* Unité de l'axe vertical, au-dessus plutôt que sur l'axe où elle chevauchait les graduations. */}
          <p aria-hidden className="mb-1 text-xs text-texte-secondaire">Montants en MAD</p>
          <div aria-hidden className="h-70 w-full">
            <ResponsiveContainer width="100%" height={HAUTEUR_GRAPHIQUE}>
              <BarChart data={versPoints(activite)} barGap={2} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--bordure)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="jour"
                  tickFormatter={formaterJourCourt}
                  tick={{ fill: "var(--texte-secondaire)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--bordure)" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formaterMontantCompact}
                  tick={{ fill: "var(--texte-secondaire)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: "var(--primaire-doux)", opacity: 0.6 }}
                  content={({ active, payload }) => (
                    <InfobulleJour actif={active} point={payload?.[0]?.payload as PointGraphique | undefined} />
                  )}
                />
                {SERIES.map((serie) => (
                  <Bar
                    key={serie.cle}
                    dataKey={serie.cle}
                    name={serie.libelle}
                    fill={serie.couleur}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    // Pas d'animation d'entrée : les règles du projet limitent les animations.
                    isAnimationActive={false}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <TableauActivite activite={activite} />
        </>
      )}
    </Carte>
  );
}
