/** Mélange aléatoire (Fisher-Yates) — utilisé pour les questions et les choix. */
export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const PASS_THRESHOLD = 0.8; // 80 % pour décrocher un certificat

export function percent(score: number, total: number): number {
  if (!total) return 0;
  return Math.round((score / total) * 100);
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Libellé et couleurs d'un résultat de quiz. */
export function verdict(pct: number) {
  if (pct >= 90)
    return { label: "Excellent ! 🏆", tone: "text-emerald-600", emoji: "🏆" };
  if (pct >= 80)
    return { label: "Certifié ! 🎓", tone: "text-emerald-600", emoji: "🎓" };
  if (pct >= 60)
    return { label: "Bien joué ! 💪", tone: "text-amber-600", emoji: "💪" };
  if (pct >= 40)
    return { label: "À consolider 📚", tone: "text-amber-600", emoji: "📚" };
  return { label: "Continue de réviser 🔥", tone: "text-rose-600", emoji: "🔥" };
}
