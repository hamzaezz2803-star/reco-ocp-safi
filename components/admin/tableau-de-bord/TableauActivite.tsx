import type { ActiviteJour } from "@/types";
import { formaterJourLong, formaterMontant } from "@/lib/format";

// Version texte du graphique, lue par les lecteurs d'écran à la place des barres.
export function TableauActivite({ activite }: { activite: ActiviteJour[] }) {
  return (
    <table className="sr-only">
      <caption>Rechargements et débits des 7 derniers jours</caption>
      <thead>
        <tr>
          <th scope="col">Jour</th>
          <th scope="col">Rechargements</th>
          <th scope="col">Débits</th>
        </tr>
      </thead>
      <tbody>
        {activite.map(({ jour, credits, debits }) => (
          <tr key={jour}>
            <th scope="row">{formaterJourLong(jour)}</th>
            <td>
              {credits.nombre} pour {formaterMontant(credits.montant)}
            </td>
            <td>
              {debits.nombre} pour {formaterMontant(debits.montant)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
