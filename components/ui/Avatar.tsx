// Initiales des deux premiers mots du nom : « Karim Benmoussa » donne « KB ».
function initiales(nom: string): string {
  return nom
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join("");
}

export function Avatar({ nom }: { nom: string }) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primaire text-sm font-semibold text-primaire-texte"
    >
      {initiales(nom)}
    </span>
  );
}
