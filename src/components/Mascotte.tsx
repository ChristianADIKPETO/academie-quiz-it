"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Mascotte « Bot Sourire » : petit robot flottant qui donne un conseil
 * et invite vers la Salle de jeux. Fermeture mémorisée (localStorage).
 */

const TIPS = [
  "Astuce : lis l'explication même quand tu as juste — c'est là que ça s'imprime ! 🧠",
  "Un quiz par jour, c'est mieux que dix la veille. 📅",
  "Le mode Examen chronomètre tes réponses, comme le vrai. ⏱️",
  "Fais l'intrus entre deux quiz pour aérer la tête. 🔎",
  "Les « ★ à revoir » reviennent dans tes flashcards. ⭐",
  "Expliquer à voix haute ce qu'on vient de lire, c'est le meilleur test. 🔊",
];

const KEY = "aqit_mascot_closed";

export default function Mascotte() {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(TIPS[0]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let closed = false;
    try {
      closed = localStorage.getItem(KEY) === "1";
    } catch {
      /* ignore */
    }
    if (closed) return;
    setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
    const t = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(t);
  }, []);

  function close() {
    setVisible(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 print:hidden">
      {open && (
        <div className="w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold">🤖 Bot Sourire</p>
            <button
              onClick={close}
              aria-label="Ne plus afficher"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tip}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/jeux"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
            >
              🎮 Salle de jeux
            </Link>
            <button
              onClick={() => setTip(TIPS[Math.floor(Math.random() * TIPS.length)])}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:border-brand-400 dark:border-slate-600"
            >
              Autre astuce
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Ouvrir la mascotte"
        className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-sky-500 text-2xl shadow-lg shadow-brand-500/40 transition hover:scale-110"
      >
        🤖
      </button>
    </div>
  );
}
