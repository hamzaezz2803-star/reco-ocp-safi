import { LoaderCircle } from "lucide-react";

export function EcranChargement({ message = "Chargement..." }: { message?: string }) {
  return (
    <div role="status" className="flex flex-1 items-center justify-center gap-2 p-8 text-texte-secondaire">
      <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
      <span>{message}</span>
    </div>
  );
}
