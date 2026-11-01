import Link from "next/link";
import type { LienAdmin } from "./liens-admin";

interface ProprietesLienBarreLaterale {
  lien: LienAdmin;
  actif: boolean;
  // Barre réduite (bureau) : icône seule, libellé en infobulle.
  reduite: boolean;
  surClic: () => void;
}

export function LienBarreLaterale({ lien, actif, reduite, surClic }: ProprietesLienBarreLaterale) {
  const Icone = lien.icone;

  return (
    <Link
      href={lien.href}
      onClick={surClic}
      aria-current={actif ? "page" : undefined}
      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primaire ${
        reduite ? "md:justify-center md:px-0" : ""
      } ${actif ? "bg-primaire-doux text-primaire" : "text-texte-secondaire hover:bg-primaire-doux hover:text-texte"}`}
    >
      <Icone className="size-5 shrink-0" aria-hidden />
      {/* sr-only plutôt que masqué : le lien garde son nom pour les lecteurs d'écran. */}
      <span className={reduite ? "md:sr-only" : ""}>{lien.libelle}</span>
      {reduite && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md border border-bordure bg-surface px-2.5 py-1.5 text-xs font-medium text-texte shadow-md md:group-hover:block md:group-focus-visible:block"
        >
          {lien.libelle}
        </span>
      )}
    </Link>
  );
}
