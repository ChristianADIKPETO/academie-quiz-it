"use client";

import { useCallback, useEffect, useState } from "react";

type Theme = { name: string; slug: string; icon: string; color: string };

type Card = {
  id: number;
  statement: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  difficulty: string;
  theme: { name: string; slug: string; icon: string };
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function Flashcards({ themes }: { themes: Theme[] }) {
  const [slug, setSlug] = useState("mix");
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revealed, setRevealed] = useState(false); // mode "question sans options"

  const load = useCallback(async (target: string) => {
    setLoading(true);
    setError("");
    setI(0);
    setFlipped(false);
    setRevealed(false);
    try {
      const res = await fetch(`/api/quiz?slug=${target}&count=20`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Chargement impossible.");
      setCards(data.questions);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(slug);
  }, [load, slug]);

  function go(delta: number) {
    setFlipped(false);
    setRevealed(false);
    setI((v) => Math.min(Math.max(v + delta, 0), cards.length - 1));
  }

  // Raccourcis : Espace = retourner, ← → = navigation, Q = cacher les options
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!cards.length) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (revealed) setFlipped((v) => !v);
        else setRevealed(true);
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key.toLowerCase() === "q") setRevealed((v) => !v);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const card = cards[i];
  const answer = card ? card.choices[card.answerIndex] : "";

  return (
    <div>
      {/* Sélecteur de thème */}
      <div className="mb-5 flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setSlug("mix")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            slug === "mix"
              ? "bg-brand-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
          }`}
        >
          🎲 Tous
        </button>
        {themes.map((t) => (
          <button
            key={t.slug}
            onClick={() => setSlug(t.slug)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              slug === t.slug
                ? "bg-brand-600 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            {t.icon} {t.name}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid h-72 place-items-center rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10">
          {error}
        </div>
      )}

      {!loading && !error && card && (
        <>
          <div
            className={`flip-card relative h-80 w-full cursor-pointer ${
              flipped ? "is-flipped" : ""
            }`}
            onClick={() => (revealed ? setFlipped((v) => !v) : setRevealed(true))}
          >
            <div className="flip-card-inner relative h-full w-full">
              {/* Recto */}
              <div className="flip-face absolute inset-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {card.theme.icon} {card.theme.name}
                  </span>
                  <span>{card.difficulty}</span>
                </div>

                <div className="flex h-full flex-col items-center justify-center text-center">
                  {!revealed ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setRevealed(true);
                      }}
                      className="rounded-xl border border-dashed border-slate-300 px-5 py-3 text-sm font-semibold text-slate-500 hover:border-brand-400 hover:text-brand-600 dark:border-slate-700"
                    >
                      🙈 Réponds d'abord de tête, puis affiche les options
                    </button>
                  ) : (
                    <>
                      <p className="text-lg font-semibold">{card.statement}</p>
                      <div className="mt-5 w-full space-y-2 text-left">
                        {card.choices.map((c, ci) => (
                          <div
                            key={ci}
                            className="rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800"
                          >
                            <b className="mr-2 text-slate-400">{LETTERS[ci]}</b>
                            {c}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-slate-400">
                  Touche la carte pour voir la réponse
                </p>
              </div>

              {/* Verso */}
              <div className="flip-face flip-back absolute inset-0 rounded-3xl border-2 border-brand-400 bg-gradient-to-br from-brand-600 to-sky-600 p-6 text-white shadow-lg">
                <p className="text-xs uppercase tracking-wide opacity-80">
                  ✅ Bonne réponse
                </p>
                <div className="flex h-full flex-col justify-center">
                  <p className="text-xl font-bold">{answer}</p>
                  <p className="mt-4 rounded-2xl bg-white/15 p-3 text-sm leading-relaxed">
                    💬 {card.explanation}
                  </p>
                </div>
                <p className="absolute bottom-4 left-0 right-0 text-center text-xs opacity-70">
                  Touche la carte pour revenir
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              onClick={() => go(-1)}
              disabled={i === 0}
              className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold disabled:opacity-40 dark:border-slate-700"
            >
              ← Précédent
            </button>

            <span className="text-sm font-semibold text-slate-500">
              {i + 1} / {cards.length}
            </span>

            <button
              onClick={() => go(1)}
              disabled={i === cards.length - 1}
              className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold disabled:opacity-40 dark:border-slate-700"
            >
              Suivant →
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Espace : retourner la carte · ← → : naviguer · Q : masquer les options
          </p>
        </>
      )}
    </div>
  );
}
