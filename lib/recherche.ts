// Recherche insensible à la casse, aux accents et aux espaces : « elfassi » trouve « El Fassi ».
export function normaliserTexte(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, "")
    .toLowerCase();
}

export function contientTexte(valeurs: string[], recherche: string): boolean {
  const cherche = normaliserTexte(recherche);
  return cherche === "" || valeurs.some((valeur) => normaliserTexte(valeur).includes(cherche));
}
