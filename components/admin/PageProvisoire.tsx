import { Construction } from "lucide-react";

// Page admin en attente de son contenu : seul le titre est affiché.
export function PageProvisoire({ titre }: { titre: string }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-bordure bg-surface px-6 py-16 text-center">
      <Construction className="size-8 text-texte-secondaire" aria-hidden />
      <h2 className="text-xl font-semibold text-texte">{titre}</h2>
      <p className="text-sm text-texte-secondaire">Cette page sera disponible prochainement.</p>
    </section>
  );
}
