// Règle unique des mots de passe : appliquée par l'API et rappelée dans les formulaires.
const LONGUEUR_MINIMALE = 8;

export const REGLE_MOT_DE_PASSE = `Au moins ${LONGUEUR_MINIMALE} caractères, dont au moins un chiffre.`;

export function respecteRegleMotDePasse(motDePasse: string): boolean {
  return motDePasse.length >= LONGUEUR_MINIMALE && /\d/.test(motDePasse);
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
