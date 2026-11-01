"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { ListeNotifications, type Notification, type TypeNotification } from "./ListeNotifications";

const DUREE_AFFICHAGE_MS = 4000;

interface ActionsNotifications {
  succes: (message: string) => void;
  erreur: (message: string) => void;
}

const ContexteNotifications = createContext<ActionsNotifications | null>(null);

// Notifications courtes (toasts) affichées en haut à droite, retirées automatiquement.
export function FournisseurNotifications({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const prochainId = useRef(0);

  const retirer = useCallback((id: number) => {
    setNotifications((actuelles) => actuelles.filter((notification) => notification.id !== id));
  }, []);

  const ajouter = useCallback(
    (type: TypeNotification, message: string) => {
      const id = prochainId.current++;
      setNotifications((actuelles) => [...actuelles, { id, type, message }]);
      setTimeout(() => retirer(id), DUREE_AFFICHAGE_MS);
    },
    [retirer],
  );

  const actions = useMemo<ActionsNotifications>(
    () => ({ succes: (message) => ajouter("succes", message), erreur: (message) => ajouter("erreur", message) }),
    [ajouter],
  );

  return (
    <ContexteNotifications value={actions}>
      {children}
      <ListeNotifications notifications={notifications} retirer={retirer} />
    </ContexteNotifications>
  );
}

export function useNotifications(): ActionsNotifications {
  const actions = useContext(ContexteNotifications);
  if (actions === null) throw new Error("useNotifications doit être utilisé dans FournisseurNotifications.");
  return actions;
}
