import Image from "next/image";

// Proportions du fichier public/logo-ocp.png (522 × 478).
const LARGEUR_LOGO = 44;
const HAUTEUR_LOGO = 40;

// `compact` n'affiche que le logo, pour les espaces étroits.
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Image
        src="/logo-ocp.png"
        alt={compact ? "OCP, Reco Solde" : "OCP"}
        width={LARGEUR_LOGO}
        height={HAUTEUR_LOGO}
        priority
        className="shrink-0"
      />
      {!compact && (
        <div className="leading-tight">
          <p className="font-semibold text-texte">Reco Solde</p>
          <p className="text-sm text-texte-secondaire">OCP Safi</p>
        </div>
      )}
    </div>
  );
}
