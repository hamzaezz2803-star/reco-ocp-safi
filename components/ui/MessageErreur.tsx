import { CircleAlert } from "lucide-react";

export function MessageErreur({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-erreur-bordure bg-erreur-fond px-3 py-2.5 text-sm text-erreur"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
