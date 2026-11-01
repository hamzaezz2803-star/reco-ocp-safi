// Règles des mots de passe : appliquées par l'API et affichées, cochées en direct, dans les formulaires.
const LONGUEUR_MINIMALE = 8;

export const REGLE_MOT_DE_PASSE = `Au moins ${LONGUEUR_MINIMALE} caractères, dont une lettre et un chiffre.`;

export function respecteRegleMotDePasse(motDePasse: string): boolean {
  return motDePasse.length >= LONGUEUR_MINIMALE && /\p{L}/u.test(motDePasse) && /\d/.test(motDePasse);
}

export interface RegleVerifiee {
  libelle: string;
  respectee: boolean;
}

interface ContexteRegles {
  ancien: string;
  // Valeur publique à ne pas réutiliser, ex. le matricule d'un collaborateur.
  interdit?: { valeur: string; libelle: string };
}

// Liste affichée sous le champ : chaque règle se coche dès qu'elle est respectée.
export function verifierRegles(nouveau: string, { ancien, interdit }: ContexteRegles): RegleVerifiee[] {
  const regles: RegleVerifiee[] = [
    { libelle: `Au moins ${LONGUEUR_MINIMALE} caractères`, respectee: nouveau.length >= LONGUEUR_MINIMALE },
    { libelle: "Au moins une lettre", respectee: /\p{L}/u.test(nouveau) },
    { libelle: "Au moins un chiffre", respectee: /\d/.test(nouveau) },
  ];
  if (interdit) regles.push({ libelle: `Différent de ${interdit.libelle}`, respectee: nouveau !== "" && nouveau !== interdit.valeur });
  regles.push({ libelle: "Différent de l'ancien mot de passe", respectee: nouveau !== "" && nouveau !== ancien });
  return regles;
}

const LETTRES = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
const CHIFFRES = "23456789";

// Mot de passe provisoire lisible (sans 0/O ni 1/l/I), qui respecte toujours la règle.
export function genererMotDePasseProvisoire(): string {
  const aleatoires = crypto.getRandomValues(new Uint8Array(10));
  const caracteres = Array.from(aleatoires, (octet, index) => {
    const alphabet = index % 4 === 3 ? CHIFFRES : LETTRES;
    return alphabet[octet % alphabet.length];
  });
  return caracteres.join("");
}
