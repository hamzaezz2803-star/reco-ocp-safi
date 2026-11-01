// Initiales des deux premiers mots du nom : « Karim Benmoussa » donne « KB ».
function initiales(nom: string): string {
  return nom
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join("");
}

const TAILLES = {
  normale: "size-9 text-sm",
  grande: "size-14 text-lg",
};

export function Avatar({ nom, taille = "normale" }: { nom: string; taille?: keyof typeof TAILLES }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-primaire font-semibold text-primaire-texte ${TAILLES[taille]}`}
    >
      {initiales(nom)}
    </span>
  );
}
