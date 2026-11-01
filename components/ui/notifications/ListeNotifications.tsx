import { CircleCheck, CircleX, X } from "lucide-react";

export type TypeNotification = "succes" | "erreur";

export interface Notification {
  id: number;
  type: TypeNotification;
  message: string;
}

interface ProprietesListeNotifications {
  notifications: Notification[];
  retirer: (id: number) => void;
}

// Zone toujours présente dans la page : les lecteurs d'écran annoncent chaque nouvelle notification.
// Une modale ouverte passe au-dessus : les erreurs d'une modale s'affichent donc dans la modale.
export function ListeNotifications({ notifications, retirer }: ProprietesListeNotifications) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-2 sm:left-auto sm:right-4 sm:w-96"
    >
      {notifications.map(({ id, type, message }) => {
        const estSucces = type === "succes";
        const Icone = estSucces ? CircleCheck : CircleX;
        return (
          <div
            key={id}
            role={estSucces ? "status" : "alert"}
            className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-bordure bg-surface px-4 py-3 text-sm text-texte shadow-lg"
          >
            <Icone className={`mt-0.5 size-5 shrink-0 ${estSucces ? "text-primaire" : "text-erreur"}`} aria-hidden />
            <p className="flex-1">{message}</p>
            <button
              type="button"
              onClick={() => retirer(id)}
              aria-label="Fermer la notification"
              className="rounded-md p-0.5 text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
