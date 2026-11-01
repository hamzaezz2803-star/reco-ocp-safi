"use client";

import { ChevronRight, Copy } from "lucide-react";
import { Bouton } from "@/components/ui/Bouton";
import { useNotifications } from "@/components/ui/notifications/ContexteNotifications";

// Contrat prévu avec RECO, affiché pour la documentation : rien n'est appelé en HTTP ici.
const EXEMPLE_REQUETE = `POST /api/webhooks/reco HTTP/1.1
Content-Type: application/json
X-Reco-Signature: sha256=3f7a9c...e21b

{
  "transaction_id": "RECO-20261101-A7K2P",
  "matricule": "104215",
  "montant": 250.00,
  "date": "2026-11-01T09:30:00Z"
}`;

export function FormatWebhook() {
  const notifications = useNotifications();

  async function copier() {
    try {
      await navigator.clipboard.writeText(EXEMPLE_REQUETE);
      notifications.succes("Exemple de requête copié dans le presse-papiers.");
    } catch {
      notifications.erreur("La copie a échoué : sélectionnez le texte et copiez-le manuellement.");
    }
  }

  return (
    <details className="group rounded-xl border border-bordure bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 font-semibold text-texte focus-visible:outline-2 focus-visible:outline-primaire sm:px-5 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden />
        Format du webhook
      </summary>
      <div className="flex flex-col gap-3 border-t border-bordure px-4 py-4 text-sm text-texte-secondaire sm:px-5">
        <p>
          RECO envoie une requête <code className="font-mono text-texte">POST</code> par rechargement. L&apos;en-tête{" "}
          <code className="font-mono text-texte">X-Reco-Signature</code> contient la signature HMAC-SHA256 du corps,
          calculée avec une clé partagée : le serveur la vérifiera avant tout crédit. Un même{" "}
          <code className="font-mono text-texte">transaction_id</code> n&apos;est jamais crédité deux fois.
        </p>
        <pre className="overflow-x-auto rounded-md border border-bordure bg-fond p-3 font-mono text-xs leading-relaxed text-texte">
          {EXEMPLE_REQUETE}
        </pre>
        <Bouton variante="secondaire" onClick={copier} className="self-start">
          <Copy className="size-4" aria-hidden />
          Copier
        </Bouton>
      </div>
    </details>
  );
}
