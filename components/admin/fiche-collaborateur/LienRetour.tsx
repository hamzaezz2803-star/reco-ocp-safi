import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LienRetour() {
  return (
    <Link
      href="/admin/collaborateurs"
      className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-texte-secondaire hover:text-texte focus-visible:outline-2 focus-visible:outline-primaire"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Retour aux collaborateurs
    </Link>
  );
}
