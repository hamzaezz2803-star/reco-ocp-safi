// Jours calendaires dans le fuseau du navigateur (heure du Maroc pour les utilisateurs d'OCP Safi).

// Clé AAAA-MM-JJ du jour local d'une date.
export function cleJour(date: Date): string {
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mois}-${jour}`;
}

// Les `nombre` derniers jours, du plus ancien à aujourd'hui inclus.
export function derniersJours(nombre: number, aujourdHui = new Date()): string[] {
  return Array.from({ length: nombre }, (_, index) => {
    const date = new Date(aujourdHui);
    date.setDate(date.getDate() - (nombre - 1 - index));
    return cleJour(date);
  });
}

// Convertit une clé AAAA-MM-JJ en date locale (minuit).
export function dateDepuisCle(cle: string): Date {
  const [annee, mois, jour] = cle.split("-").map(Number);
  return new Date(annee, mois - 1, jour);
}
