"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { launchConfetti } from "@/lib/confetti";
import { speak, stopSpeaking } from "@/lib/speech";
import { unlock } from "@/lib/stickers";

type ThemeLite = { name: string; slug: string; icon: string };

type Question = {
  id: number;
  statement: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  difficulty: string;
  theme: ThemeLite;
};

type Certificate = {
  code: string;
  score: number;
  total: number;
  theme: { name: string; slug: string };
} | null;

type Status = "loading" | "error" | "playing" | "saving" | "result";

const LETTERS = ["A", "B", "C", "D", "E", "F"];
const MODELS = [5, 10, 15, 20];

export default function QuizPlayer({
  slug,
  isMix,
  title,
  color,
  mode,
  count: initialCount,
}: {
  slug: string;
  isMix: boolean;
  title: string;
  color: string;
  mode: "LEARNING" | "EXAM";
  count: number;
}) {
  const [count, setCount] = useState(initialCount);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [certificate, setCertificate] = useState<Certificate>(null);
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const isExam = mode === "EXAM";
  const current = questions[idx];
  const answered = Object.keys(picks).length;

  /* ——— Chargement du tirage ——— */
  const load = useCallback(
    async (n: number) => {
      setStatus("loading");
      setError("");
      setIdx(0);
      setPicks({});
      setRevealed(false);
      setCertificate(null);

      try {
        const res = await fetch(
          `/api/quiz?slug=${encodeURIComponent(slug)}&count=${n}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Impossible de charger le quiz.");
        if (!data.questions?.length) throw new Error("Aucune question disponible.");

        setQuestions(data.questions);
        setCount(n);
        setTimeLeft(n * 60);
        setStartedAt(Date.now());
        setStatus("playing");
      } catch (e) {
        setError((e as Error).message);
        setStatus("error");
      }
    },
    [slug]
  );

  useEffect(() => {
    load(initialCount);
  }, [load, initialCount]);

  /* ——— Chronomètre du mode examen ——— */
  useEffect(() => {
    if (status !== "playing" || !isExam) return;
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [status, isExam, count]);

  /* ——— Enregistrement du résultat ——— */
  const submit = useCallback(async () => {
    setStatus("saving");
    const payload = questions.map((q) => ({
      questionId: q.id,
      chosenIndex: picks[q.id] ?? -1,
    }));

    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          themeSlug: isMix ? null : slug,
          mode,
          duration: Math.round((Date.now() - startedAt) / 1000),
          answers: payload,
        }),
      });
      const data = await res.json();
      if (res.ok && data.certificate) setCertificate(data.certificate);
    } catch {
      /* l'affichage du résultat reste possible hors-ligne */
    }
    setStatus("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [questions, picks, isMix, slug, mode, startedAt]);

  // Fin automatique du mode examen (temps écoulé)
  useEffect(() => {
    if (status === "playing" && isExam && timeLeft === 0) void submit();
  }, [timeLeft, status, isExam, submit]);

  /* ——— Raccourcis clavier : A/B/C/D + Entrée ——— */
  async function toggleFavorite(questionId: number) {
    setFavorites((f) => ({ ...f, [questionId]: !f[questionId] }));
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId }),
      });
      const data = await res.json();
      if (res.ok) setFavorites((f) => ({ ...f, [questionId]: data.favorited }));
    } catch {
      /* rollback silencieux */
    }
  }

  function pick(choiceIndex: number) {
    if (!current || status !== "playing") return;
    if (revealed && !isExam) return;
    setPicks((p) => ({ ...p, [current.id]: choiceIndex }));
    if (!isExam) setRevealed(true);
  }

  function next() {
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      setRevealed(false);
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      void submit();
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (status !== "playing") return;
      const k = e.key.toUpperCase();
      const i = LETTERS.indexOf(k);
      if (i >= 0 && current && i < current.choices.length) {
        e.preventDefault();
        pick(i);
      } else if (e.key === "Enter" && (revealed || isExam)) {
        e.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const score = useMemo(
    () =>
      questions.reduce(
        (acc, q) => acc + (picks[q.id] === q.answerIndex ? 1 : 0),
        0
      ),
    [questions, picks]
  );

  /* ——— Célébration à l'écran de résultat : voix + confettis + stickers ——— */
  useEffect(() => {
    if (status !== "result" || questions.length === 0) return;
    const pct = Math.round((score / questions.length) * 100);

    if (certificate) unlock("quiz-cert");
    if (pct === 100) {
      unlock("quiz-100");
      launchConfetti(170);
      speak(`Sans faute ! ${pct} pour cent. Félicitations !`);
    } else if (pct >= 80) {
      launchConfetti(90);
      speak(`Bravo ! ${pct} pour cent. Beau travail !`);
    } else if (pct >= 60) {
      speak(`${pct} pour cent. Presque parfait, continue !`);
    } else {
      speak(`${pct} pour cent. Accroche-toi, la prochaine ira mieux !`);
    }
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, questions.length, certificate]);

  const elapsed = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0;
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  /* ——————— RENDU ——————— */

  if (status === "loading") {
    return (
      <div className="grid place-items-center rounded-3xl border border-slate-200 bg-white p-16 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        <p className="mt-4 text-slate-500">Préparation de ton tirage…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-10 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
        <p className="text-lg font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={() => load(count)}
            className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white hover:bg-rose-700"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold dark:border-slate-700"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  if (status === "result") {
    const pct = Math.round((score / questions.length) * 100);
    const verdict =
      pct >= 80
        ? { text: "Excellent ! 🏆", cls: "text-emerald-600" }
        : pct >= 60
          ? { text: "Bien joué ! 💪", cls: "text-amber-600" }
          : { text: "À consolider 📚", cls: "text-rose-600" };

    return (
      <div className="space-y-6">
        {/* Score */}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative mx-auto h-36 w-36">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                strokeWidth="12"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                strokeWidth="12"
                strokeLinecap="round"
                stroke={color}
                strokeDasharray={`${(pct / 100) * 327} 327`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <span className="text-3xl font-extrabold">{pct}%</span>
            </div>
          </div>

          <p className={`mt-4 text-xl font-bold ${verdict.cls}`}>{verdict.text}</p>
          <p className="mt-1 text-slate-500">
            {score} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""} sur{" "}
            {questions.length} · {title}
          </p>

          {certificate && (
            <div className="mx-auto mt-5 max-w-md rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 dark:border-amber-500/40 dark:from-amber-500/10 dark:to-yellow-500/10">
              <div className="text-2xl">🎓</div>
              <p className="mt-1 font-bold text-amber-700 dark:text-amber-300">
                Certificat débloqué !
              </p>
              <p className="text-xs text-amber-700/80 dark:text-amber-300/80">
                {certificate.theme.name} · code{" "}
                <code className="font-mono font-bold">{certificate.code}</code>
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => load(count)}
              className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
            >
              🔄 Rejouer
            </button>
            <Link
              href="/mon-parcours"
              className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold hover:border-brand-400 dark:border-slate-700"
            >
              📊 Mon parcours
            </Link>
            <Link
              href="/#themes"
              className="rounded-xl border border-slate-300 px-5 py-2.5 font-semibold hover:border-brand-400 dark:border-slate-700"
            >
              Autre thème
            </Link>
          </div>
        </div>

        {/* Correction détaillée */}
        <div className="space-y-3">
          {questions.map((q, i) => {
            const chosen = picks[q.id];
            const ok = chosen === q.answerIndex;
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-4 ${
                  ok
                    ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                    : "border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-lg">{ok ? "✅" : "❌"}</span>
                  <div className="min-w-0">
                    <p className="font-medium">
                      <span className="text-slate-400">Q{i + 1}.</span> {q.statement}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      ✅ {q.choices[q.answerIndex]}
                      {!ok && (
                        <>
                          {" · "}
                          <span className="text-rose-600">
                            ❌ ta réponse : {chosen != null ? q.choices[chosen] : "—"}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="mt-2 rounded-lg bg-white/70 p-2 text-sm text-slate-600 dark:bg-slate-950/40 dark:text-slate-400">
                      💬 {q.explanation}{" "}
                      <button
                        onClick={() => speak(q.explanation)}
                        className="ml-1 rounded px-1.5 py-0.5 text-xs hover:bg-slate-200 dark:hover:bg-slate-700"
                        title="Écouter"
                      >
                        🔊
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ——— En cours de quiz ———
  const progress = ((idx + (revealed ? 1 : 0)) / questions.length) * 100;
  const chosen = current ? picks[current.id] : undefined;

  return (
    <div className="space-y-5">
      {/* Barre supérieure */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold">
            Question {idx + 1} / {questions.length}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">
              ⏱ {elapsed}s
            </span>
            {isExam ? (
              <span
                className={`rounded-lg px-3 py-1.5 font-mono font-bold ${
                  timeLeft < 30
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {mm}:{ss}
              </span>
            ) : (
              <span className="text-xs text-slate-500">{answered} validées</span>
            )}
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="bar-fill h-full rounded-full"
            style={{ width: `${progress}%`, backgroundColor: color }}
          />
        </div>
      </div>

      {/* Choix du nombre de questions (avant de jouer) */}
      {idx === 0 && !revealed && !isExam && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-300 p-3 text-sm dark:border-slate-700">
          <span className="text-slate-500">Taille du tirage :</span>
          {MODELS.map((n) => (
            <button
              key={n}
              onClick={() => {
                void load(n);
              }}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                count === n
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      {/* Question */}
      <div
        ref={scrollRef}
        className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-3 flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {current.theme.icon} {current.theme.name}
          </span>
          <span className="flex items-center gap-2">
            <button
              onClick={() => toggleFavorite(current.id)}
              title={
                favorites[current.id]
                  ? "Retirer de « à revoir »"
                  : "Mettre en favori « à revoir »"
              }
              className="rounded-full border border-slate-200 px-2.5 py-1 transition hover:border-amber-400 hover:text-amber-600 dark:border-slate-700"
            >
              {favorites[current.id] ? "★" : "☆"} à revoir
            </button>
            <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-500 dark:border-slate-700">
              {current.difficulty}
            </span>
          </span>
        </div>

        <h2 className="text-lg font-semibold leading-relaxed sm:text-xl">
          {current.statement}
        </h2>

        <div className="mt-6 space-y-3">
          {current.choices.map((choice, i) => {
            const isSelected = chosen === i;
            const isAnswer = current.answerIndex === i;
            const showResult = !isExam && revealed;

            let cls =
              "border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-950/50 dark:hover:border-brand-500";
            if (showResult && isAnswer)
              cls =
                "border-emerald-400 bg-emerald-50 dark:border-emerald-500/50 dark:bg-emerald-500/10";
            else if (showResult && isSelected)
              cls =
                "border-rose-400 bg-rose-50 dark:border-rose-500/50 dark:bg-rose-500/10";
            else if (showResult) cls = "border-slate-200 opacity-60 dark:border-slate-700";

            return (
              <button
                key={i}
                onClick={() => pick(i)}
                disabled={showResult}
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${cls}`}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {LETTERS[i]}
                </span>
                <span className="text-sm sm:text-base">{choice}</span>
                {showResult && isAnswer && <span className="ml-auto">✅</span>}
                {showResult && isSelected && !isAnswer && (
                  <span className="ml-auto">❌</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Explication (mode apprentissage) */}
        {revealed && (
          <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">💡 Explication</p>
              <button
                onClick={() => speak(current.explanation)}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold shadow-sm hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800"
                title="Écouter l'explication"
              >
                🔊 Écouter
              </button>
            </div>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              {current.explanation}
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          {(!revealed || isExam) && (
            <button
              onClick={() => setPicks((p) => ({ ...p, [current.id]: -1 }))}
              className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              ↺ Effacer ma réponse
            </button>
          )}

          {!isExam && !revealed && (
            <p className="hidden text-xs text-slate-400 sm:block">
              Raccourcis : A B C D puis Entrée
            </p>
          )}

          <button
            onClick={next}
            disabled={chosen === undefined || (!revealed && !isExam)}
            className="rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {idx === questions.length - 1
              ? "🏁 Voir mon score"
              : !isExam && !revealed
                ? "Valider"
                : "Question suivante →"}
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        {isExam
          ? "⏱️ En mode examen, la correction s'affiche à la fin du tirage."
          : "Chaque réponse est corrigée et expliquée immédiatement."}
      </p>
    </div>
  );
}
