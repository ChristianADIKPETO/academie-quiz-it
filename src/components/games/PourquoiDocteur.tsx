"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { WHY, type WhyEntry } from "@/data/games";
import { speak, stopSpeaking } from "@/lib/speech";
import { unlock } from "@/lib/stickers";

type Step = "question" | "answer" | "detail";

const CATS: { id: string; label: string; icon: string }[] = [
  { id: "all", label: "Tout", icon: "🎲" },
  { id: "web", label: "Web", icon: "🌐" },
  { id: "js", label: "JavaScript", icon: "⚡" },
  { id: "react", label: "React", icon: "⚛️" },
  { id: "git", label: "Git", icon: "🌿" },
  { id: "bdd", label: "Bases de données", icon: "🗄️" },
  { id: "algo", label: "Algorithmes", icon: "🧮" },
  { id: "securite", label: "Cybersécurité", icon: "🛡️" },
  { id: "reseau", label: "Réseau", icon: "📡" },
  { id: "systeme", label: "Système", icon: "💻" },
];

export default function PourquoiDocteur() {
  const [cat, setCat] = useState("all");
  const [step, setStep] = useState<Step>("question");
  const [index, setIndex] = useState(0);
  const [read, setRead] = useState<number[]>([]);

  const pool = useMemo<WhyEntry[]>(
    () => (cat === "all" ? WHY : WHY.filter((w) => w.cat === cat)),
    [cat]
  );

  const current: WhyEntry | null = pool.length ? pool[index % pool.length] : null;

  function pickCategory(id: string) {
    setCat(id);
    setIndex(0);
    setStep("question");
    setRead([]);
    stopSpeaking();
  }

  function reveal(next: Step) {
    setStep(next);
    if (current) {
      if (next === "answer") speak(current.a);
      if (next === "detail") speak(current.det);
    }
  }

  function nextCard() {
    stopSpeaking();
    if (current) {
      const globalIndex = WHY.indexOf(current);
      setRead((r) => (r.includes(globalIndex) ? r : [...r, globalIndex]));
      if (read.length + 1 >= 10) unlock("pourquoi-10");
    }
    setIndex((i) => i + 1);
    setStep("question");
  }

  if (!current) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-lg font-semibold">Aucune carte dans cette catégorie.</p>
        <button
          onClick={() => pickCategory("all")}
          className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          Tout afficher
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c.id}
            onClick={() => pickCategory(c.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              cat === c.id
                ? "bg-brand-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* Carte */}
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm uppercase tracking-wide text-slate-400">
          Carte {(index % pool.length) + 1} / {pool.length} · {read.length} lue
          {read.length > 1 ? "s" : ""}
        </p>

        <h2 className="mt-4 text-2xl font-bold leading-snug">{current.q}</h2>

        {step === "question" && (
          <>
            <p className="mt-4 text-slate-500">Réfléchis… puis découvre la réponse 👇</p>
            <button
              onClick={() => reveal("answer")}
              className="mt-6 rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
            >
              👀 Voir la réponse
            </button>
          </>
        )}

        {step !== "question" && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
              <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                ✅ {current.a}
              </p>
            </div>

            {step === "answer" && (
              <button
                onClick={() => reveal("detail")}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold hover:border-brand-400 dark:border-slate-700"
              >
                📖 Pourquoi ? (l'explication)
              </button>
            )}

            {step === "detail" && (
              <div className="rounded-2xl bg-slate-50 p-4 text-left text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                <p>💡 {current.det}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => speak(`${current.q} ${current.a} ${current.det}`)}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    🔊 Réécouter
                  </button>
                  <button
                    onClick={() => stopSpeaking()}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    ⏹ Stop
                  </button>
                  <button
                    onClick={nextCard}
                    className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Carte suivante →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <Link
          href="/jeux"
          className="text-sm font-semibold text-slate-500 hover:text-brand-600"
        >
          ← Retour à la Salle de jeux
        </Link>
      </div>
    </div>
  );
}
