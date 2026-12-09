/** Records des mini-jeux, stockés localement (localStorage). */

const KEY = "aqit_records";

export type Records = {
  motmystere: number;
  intrus: number;
  played: number;
};

const EMPTY: Records = { motmystere: 0, intrus: 0, played: 0 };

export function getRecords(): Records {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Records>) };
  } catch {
    return EMPTY;
  }
}

/** Enregistre un score. Retourne true si c'est un nouveau record. */
export function saveRecord(game: "motmystere" | "intrus", score: number): boolean {
  const records = getRecords();
  const isRecord = score > records[game];
  records[game] = Math.max(records[game], score);
  records.played = (records.played ?? 0) + 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    /* stockage indisponible */
  }
  return isRecord;
}

export function bumpGamesPlayed(): void {
  const records = getRecords();
  records.played = (records.played ?? 0) + 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    /* ignore */
  }
}
