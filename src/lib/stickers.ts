/**
 * Stickers : récompenses locales (localStorage).
 * Gagnés en jouant dans la Salle de jeux — comme le « Cahier de Réussites »
 * du modèle Dr Sourire.
 */

const KEY = "aqit_stickers";

export type StickerId =
  | "mot-5"
  | "mot-record"
  | "intrus-8"
  | "intrus-record"
  | "pourquoi-10"
  | "quiz-100"
  | "quiz-cert";

export type Sticker = {
  id: StickerId;
  emoji: string;
  name: string;
  how: string;
};

export const STICKERS: Sticker[] = [
  { id: "mot-5", emoji: "🔤", name: "Épéiste du clavier", how: "Trouve 5 mots en une partie de Mot Mystère" },
  { id: "mot-record", emoji: "🏆", name: "Record de mots", how: "Bats ton record au Mot Mystère" },
  { id: "intrus-8", emoji: "🔎", name: "Œil de lynx", how: "8 bons intrus sur 10" },
  { id: "intrus-record", emoji: "🥇", name: "Champion de l'intrus", how: "Bats ton record à Trouvez l'intrus" },
  { id: "pourquoi-10", emoji: "🧠", name: "Curieux du code", how: "Lis 10 cartes « Pourquoi ? »" },
  { id: "quiz-100", emoji: "💯", name: "Sans faute", how: "Termine un quiz à 100 %" },
  { id: "quiz-cert", emoji: "🎓", name: "Certifié", how: "Obtiens ton premier certificat" },
];

function read(): StickerId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StickerId[]) : [];
  } catch {
    return [];
  }
}

export function getUnlocked(): StickerId[] {
  return read();
}

/** Débloque un sticker. Retourne true si c'est un nouveau. */
export function unlock(id: StickerId): boolean {
  const list = read();
  if (list.includes(id)) return false;
  const next = [...list, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* stockage indisponible */
  }
  return true;
}
