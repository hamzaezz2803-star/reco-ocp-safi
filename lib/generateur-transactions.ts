import type {
  Collaborateur,
  Solde,
  SourceTransaction,
  Transaction,
  TypeTransaction,
} from "@/types";

const NOMBRE_JOURS = 30;
const SEUIL_RECHARGE_CENTIMES = 15_000;

interface ModeleOperation {
  libelle: string;
  minimumCentimes: number;
  maximumCentimes: number;
}

const CREDITS: ModeleOperation[] = [
  { libelle: "Alimentation mensuelle RECO", minimumCentimes: 30_000, maximumCentimes: 100_000 },
  { libelle: "Prime de panier RECO", minimumCentimes: 10_000, maximumCentimes: 30_000 },
  { libelle: "Régularisation RECO", minimumCentimes: 2_000, maximumCentimes: 15_000 },
];

const DEBITS: ModeleOperation[] = [
  { libelle: "Restaurant d'entreprise", minimumCentimes: 2_500, maximumCentimes: 6_000 },
  { libelle: "Cafétéria", minimumCentimes: 500, maximumCentimes: 2_500 },
  { libelle: "Économat", minimumCentimes: 5_000, maximumCentimes: 30_000 },
  { libelle: "Navette de transport", minimumCentimes: 1_000, maximumCentimes: 3_000 },
];

// Opération avant numérotation globale (id et référence dépendent de l'ordre chronologique).
interface OperationBrute {
  matricule: string;
  type: TypeTransaction;
  montantCentimes: number;
  soldeApresCentimes: number;
  libelle: string;
  date: Date;
}

type Aleatoire = () => number;

// Générateur à graine fixe (mulberry32) : mêmes données à chaque chargement,
// côté serveur comme côté client, ce qui évite les écarts d'hydratation.
function creerAleatoire(graine: number): Aleatoire {
  let etat = graine;
  return () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function entierEntre(aleatoire: Aleatoire, minimum: number, maximum: number): number {
  return minimum + Math.floor(aleatoire() * (maximum - minimum + 1));
}

function choisir<T>(aleatoire: Aleatoire, liste: T[]): T {
  return liste[Math.floor(aleatoire() * liste.length)];
}

// Ancré sur minuit UTC pour que serveur et client calculent les mêmes dates.
function debutDuJour(): Date {
  const aujourdHui = new Date();
  aujourdHui.setUTCHours(0, 0, 0, 0);
  return aujourdHui;
}

// Période couverte : aujourd'hui et les jours précédents, sans jamais dépasser l'heure actuelle.
function tirerDates(aleatoire: Aleatoire, nombre: number, reference: Date): Date[] {
  const maintenant = Date.now();
  const dates: Date[] = [];
  for (let i = 0; i < nombre; i++) {
    const date = new Date(reference);
    date.setUTCDate(date.getUTCDate() - entierEntre(aleatoire, 0, NOMBRE_JOURS - 1));
    date.setUTCHours(entierEntre(aleatoire, 7, 18), entierEntre(aleatoire, 0, 59));
    if (date.getTime() > maintenant) date.setUTCDate(date.getUTCDate() - 1);
    dates.push(date);
  }
  return dates.sort((a, b) => a.getTime() - b.getTime());
}

function tirerMontant(aleatoire: Aleatoire, modele: ModeleOperation): number {
  return entierEntre(aleatoire, modele.minimumCentimes, modele.maximumCentimes);
}

// Un collaborateur au solde bas est rechargé ; un débit ne rend jamais le solde négatif.
function tirerOperation(
  aleatoire: Aleatoire,
  soldeCentimes: number,
): { type: TypeTransaction; libelle: string; montantCentimes: number } {
  const doitCrediter = soldeCentimes < SEUIL_RECHARGE_CENTIMES || aleatoire() < 0.2;
  if (doitCrediter) {
    const modele = choisir(aleatoire, CREDITS);
    return { type: "CREDIT", libelle: modele.libelle, montantCentimes: tirerMontant(aleatoire, modele) };
  }
  const modele = choisir(aleatoire, DEBITS);
  const montantCentimes = Math.min(tirerMontant(aleatoire, modele), soldeCentimes);
  return { type: "DEBIT", libelle: modele.libelle, montantCentimes };
}

function genererOperationsCollaborateur(
  aleatoire: Aleatoire,
  collaborateur: Collaborateur,
  reference: Date,
): OperationBrute[] {
  // Les comptes inactifs ont peu d'historique récent.
  const nombre = collaborateur.actif ? entierEntre(aleatoire, 6, 8) : entierEntre(aleatoire, 2, 3);
  // Solde de départ : historique antérieur à la période générée.
  let soldeCentimes = entierEntre(aleatoire, 200, 1_500) * 100;

  return tirerDates(aleatoire, nombre, reference).map((date) => {
    const operation = tirerOperation(aleatoire, soldeCentimes);
    soldeCentimes += operation.type === "CREDIT" ? operation.montantCentimes : -operation.montantCentimes;
    return { ...operation, matricule: collaborateur.matricule, soldeApresCentimes: soldeCentimes, date };
  });
}

function formaterJour(date: Date): string {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function versTransaction(operation: OperationBrute, index: number): Transaction {
  const numero = String(index + 1).padStart(5, "0");
  const source: SourceTransaction = operation.type === "CREDIT" ? "RECO" : "PLATEFORME";
  const prefixe = source === "RECO" ? "RECO" : "PLT";
  return {
    id: `TRX-${numero}`,
    matricule: operation.matricule,
    type: operation.type,
    montant: operation.montantCentimes / 100,
    soldeApres: operation.soldeApresCentimes / 100,
    source,
    reference: `${prefixe}-${formaterJour(operation.date)}-${numero}`,
    libelle: operation.libelle,
    date: operation.date.toISOString(),
  };
}

// Le solde final est le dernier soldeApres : soldes et historique restent cohérents.
function calculerSolde(matricule: string, transactions: Transaction[], reference: Date): Solde {
  const historique = transactions.filter((transaction) => transaction.matricule === matricule);
  const derniere = historique.at(-1);
  return {
    matricule,
    solde: derniere?.soldeApres ?? 0,
    devise: "MAD",
    derniereMaj: derniere?.date ?? reference.toISOString(),
  };
}

export function genererSoldesEtTransactions(
  collaborateurs: Collaborateur[],
  graine: number,
): { soldes: Solde[]; transactions: Transaction[] } {
  const aleatoire = creerAleatoire(graine);
  const reference = debutDuJour();

  const transactions = collaborateurs
    .flatMap((collaborateur) => genererOperationsCollaborateur(aleatoire, collaborateur, reference))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map(versTransaction);

  const soldes = collaborateurs.map((collaborateur) =>
    calculerSolde(collaborateur.matricule, transactions, reference),
  );

  return { soldes, transactions };
}
