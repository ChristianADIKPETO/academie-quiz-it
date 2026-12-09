"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { WORDS } from "@/data/games";
import { getRecords, saveRecord } from "@/lib/records";
import { speak } from "@/lib/speech";
import { launchConfetti } from "@/lib/confetti";
import { unlock } from "@/lib/stickers";

type Difficulty = "easy" | "normal" | "hard";
type Status = "idle" | "playing" | "won" | "lost" | "finished";

const ROUNDS = 5;
const LAYOUT = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"];

const DIFFICULTY: Record<
  Difficulty,
  { label: string; errors: number; hint: boolean; filter: (len: number) => boolean }
> = {
  easy: { label: "😊 Facile", errors: 9, hint: true, filter: (l) => l <= 7 },
  normal: { label: "🙂 Normal", errors: 7, hint: true, filter: (l) => l >= 5 && l <= 10 },
  hard: { label: "🔥 Difficile", errors: 5, hint: false, filter: (l) => l >= 8 },
};

/** Retire les accents : « ÉVÉNEMENT » → « EVENEMENT » */
function normalize(word: string): string {
  return word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
}

export default function MotMystere() {
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [status, setStatus] = useState<Status>("idle");
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [current, setCurrent] = useState<(typeof WORDS)[number] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [record, setRecord] = useState(0);
  const [isRecord, setIsRecord] = useState(false);

  useEffect(() => setRecord(getRecords().motmystere), []);

  const maxErrors = current ? DIFFICULTY[difficulty].errors : 7;
  const displayed = current ? normalize(current[0]) : "";
  const wrongCount = tried.filter((l) => !displayed.includes(l)).length;
  const won = status === "playing" && displayed.split("").every((c) => c === " " || tried.includes(c));

  const pickWord = useCallback(() => {
    const conf = DIFFICULTY[difficulty];
    const pool = WORDS.filter((w) => conf.filter(normalize(w[0]).length));
    const source = pool.length ? pool : WORDS;
    const chosen = source[Math.floor(Math.random() * source.length)];
    setCurrent(chosen);
    setTried([]);
    setShowHint(false);
    setStatus("playing");
  }, [difficulty]);

  function start() {
    setRound(1);
    setScore(0);
    setIsRecord(false);
    pickWord();
  }

  function guess(letter: string) {
    if (status !== "playing" || tried.includes(letter)) return;
    const next = [...tried, letter];
    setTried(next);

    if (displayed.includes(letter)) return;
    const errors = next.filter((l) => !displayed.includes(l)).length;
    if (errors >= maxErrors) {
      setStatus("lost");
      finish(false);
    }
  }

  /** Gère la fin d'un mot et enchaîne. */
  function finish(guessed: boolean) {
    if (guessed) setScore((s) => s + 1);
  }

  // Victoire automatique détectée
  useEffect(() => {
    if (status === "playing" && current && won) {
      setStatus("won");
      finish(true);
      speak(`Bravo ! Le mot était ${current[0]}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tried, status]);

  function nextRound() {
    if (round >= ROUNDS) {
      setStatus("finished");
      const newRecord = saveRecord("motmystere", score);
      setRecord(Math.max(record, score));
      setIsRecord(newRecord);
      if (score >= ROUNDS) unlock("mot-5");
      if (newRecord) unlock("mot-record");
      if (newRecord || score >= ROUNDS - 1) launchConfetti(100);
      speak(`Partie terminée ! ${score} mots sur ${ROUNDS}`);
      return;
    }
    setRound((r) => r + 1);
    pickWord();
  }

  // Clavier physique
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const k = e.key.toUpperCase();
      if (/^[A-ZÀ-ÿ]$/.test(k)) guess(normalize(k));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hangman = useMemo(() => {
    const parts = Math.round((wrongCount / maxErrors) * 7);
    return parts;
  }, [wrongCount, maxErrors]);

  /* ——————— écrans ——————— */

  if (status === "idle" || status === "finished") {
    const finished = status === "finished";
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="text-5xl">🔤</div>
        <h2 className="mt-3 text-2xl font-bold">Le Mot Mystère</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {finished
            ? `Tu as trouvé ${score} mot${score > 1 ? "s" : ""} sur ${ROUNDS} !`
            : "Devine le mot informatique lettre par lettre. 5 mots par partie."}
        </p>

        {finished && (
          <p
            className={`mt-3 text-lg font-bold ${isRecord ? "text-amber-600" : "text-brand-600"}`}
          >
            {isRecord ? "🏆 NOUVEAU RECORD !" : `Meilleur score : ${Math.max(record, score)}`}
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(Object.keys(DIFFICULTY) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                difficulty === d
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {DIFFICULTY[d].label}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={start}
            className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
          >
            {finished ? "🔄 Rejouer" : "🚀 Commencer"}
          </button>
          <Link
            href="/jeux"
            className="rounded-xl border border-slate-300 px-6 py-3 font-semibold hover:border-brand-400 dark:border-slate-700"
          >
            ← Salle de jeux
          </Link>
        </div>

        <p className="mt-5 text-sm text-slate-500">
          Record actuel : <b>{record}</b> · Le clavier physique fonctionne aussi ⌨️
        </p>
      </div>
    );
  }

  /* ——————— jeu ——————— */
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="font-semibold">
          Mot {round} / {ROUNDS}
        </span>
        <span className="text-slate-500">
          Score : <b className="text-brand-600">{score}</b>
        </span>
        <span className="text-slate-500">
          Erreurs : {wrongCount}/{maxErrors}
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
        {/* Pendu */}
        <div className="grid place-items-center rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <svg viewBox="0 0 120 140" className="h-44 w-40">
            <g stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" className="text-slate-400">
              <path d="M15 130 H75" />
              <path d="M30 130 V15 H95" />
              <path d="M30 35 L45 15" />
            </g>
            {hangman >= 1 && <circle cx="70" cy="50" r="14" className="fill-amber-400" />}
            {hangman >= 2 && <line x1="70" y1="64" x2="70" y2="95" stroke="#6366f1" strokeWidth="5" strokeLinecap="round" />}
            {hangman >= 3 && <line x1="70" y1="72" x2="55" y2="86" stroke="#6366f1" strokeWidth="5" strokeLinecap="round" />}
            {hangman >= 4 && <line x1="70" y1="72" x2="85" y2="86" stroke="#6366f1" strokeWidth="5" strokeLinecap="round" />}
            {hangman >= 5 && <line x1="70" y1="95" x2="56" y2="115" stroke="#6366f1" strokeWidth="5" strokeLinecap="round" />}
            {hangman >= 6 && <line x1="70" y1="95" x2="84" y2="115" stroke="#6366f1" strokeWidth="5" strokeLinecap="round" />}
            {hangman >= 7 && <circle cx="65" cy="47" r="2" className="fill-slate-800" />}
          </svg>
          <p className="mt-2 text-xs text-slate-500">
            {current?.[2]} {DIFFICULTY[difficulty].hint && `· ${DIFFICULTY[difficulty].label}`}
          </p>
        </div>

        {/* Mot + clavier */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap justify-center gap-2 text-3xl font-mono font-bold tracking-widest">
            {displayed.split("").map((letter, i) => (
              <span
                key={i}
                className={`w-9 border-b-4 pb-1 text-center ${
                  letter === " "
                    ? "border-transparent"
                    : tried.includes(letter)
                      ? "border-emerald-400 text-slate-900 dark:text-white"
                      : "border-slate-300 text-transparent dark:border-slate-700"
                }`}
              >
                {letter}
              </span>
            ))}
          </div>

          {DIFFICULTY[difficulty].hint && current && (
            <p className="mt-4 text-center text-sm text-slate-500">
              💡 {current[1]}
              {showHint && <span className="block font-semibold text-brand-600">Indice : {current[0][0]}…</span>}
              {!showHint && (
                <button onClick={() => setShowHint(true)} className="ml-2 text-xs underline">
                  révéler 1re lettre
                </button>
              )}
            </p>
          )}

          <div className="mt-6 space-y-2">
            {LAYOUT.map((row) => (
              <div key={row} className="flex flex-wrap justify-center gap-1.5">
                {row.split("").map((letter) => {
                  const used = tried.includes(letter);
                  const good = used && displayed.includes(letter);
                  return (
                    <button
                      key={letter}
                      onClick={() => guess(letter)}
                      disabled={used || status !== "playing"}
                      className={`h-11 w-9 rounded-lg text-sm font-bold transition ${
                        good
                          ? "bg-emerald-500 text-white"
                          : used
                            ? "bg-rose-500/80 text-white"
                            : "bg-slate-100 hover:bg-brand-100 dark:bg-slate-800 dark:hover:bg-brand-500/20"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {(status === "won" || status === "lost") && (
            <div className="mt-6 rounded-2xl p-4 text-center">
              <p className="text-lg font-bold">
                {status === "won" ? "🎉 Gagné !" : `😅 Perdu ! Le mot était ${current?.[0]}`}
              </p>
              <button
                onClick={nextRound}
                className="mt-3 rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
              >
                {round >= ROUNDS ? "🏁 Voir mon score" : "Mot suivant →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
