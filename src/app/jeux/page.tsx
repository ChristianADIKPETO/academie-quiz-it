"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WHY } from "@/data/games";
import { getRecords } from "@/lib/records";
import { getUnlocked, STICKERS, type StickerId } from "@/lib/stickers";

const GAMES = [
  {
    href: "/quiz/mix",
    emoji: "🧠",
    title: "Quiz des Champions",
    desc: "10 questions tirées au sort parmi tous les thèmes. Corrigé et expliqué à chaque réponse.",
    color: "from-indigo-500 to-sky-500",
    tag: "Mix de tous les thèmes",
  },
  {
    href: "/jeux/mot-mystere",
    emoji: "🔤",
    title: "Le Mot Mystère",
    desc: "Le pendu informatique : devine le mot lettre par lettre. 3 difficultés, clavier tactile ou physique.",
    color: "from-amber-500 to-orange-500",
    tag: "5 mots / partie",
  },
  {
    href: "/jeux/intrus",
    emoji: "🔎",
    title: "Trouvez l'intrus",
    desc: "Quatre éléments vont ensemble… un seul n'y a pas sa place. Avec un joker par partie.",
    color: "from-emerald-500 to-teal-500",
    tag: "10 manches",
  },
  {
    href: "/jeux/pourquoi",
    emoji: "❓",
    title: "Pourquoi Docteur ?",
    desc: "La question, la réponse courte, puis le détail pédagogique. Lis ou écoute à voix haute.",
    color: "from-pink-500 to-rose-500",
    tag: `${WHY.length} cartes`,
  },
];

export default function JeuxPage() {
  const [records, setRecords] = useState({ motmystere: 0, intrus: 0, played: 0 });
  const [unlocked, setUnlocked] = useState<StickerId[]>([]);

  useEffect(() => {
    setRecords(getRecords());
    setUnlocked(getUnlocked());
  }, []);

  return (
    <div className="space-y-12">
      {/* Titre */}
      <section className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          🎮 Salle de jeux
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Joue, gagne des stickers,{" "}
          <span className="bg-gradient-to-r from-amber-500 via-pink-500 to-indigo-500 bg-clip-text text-transparent">
            progresse
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
          Quatre mini-jeux pour varier les plaisirs — et garder la tête fraîche entre deux
          quiz.
        </p>
      </section>

      {/* Cartes des jeux */}
      <section className="grid gap-5 sm:grid-cols-2">
        {GAMES.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${g.color} opacity-15 transition group-hover:opacity-25`}
            />
            <div className="relative flex items-start gap-4">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${g.color} text-3xl shadow-md shadow-slate-200 dark:shadow-none`}>
                <span className="drop-shadow">{g.emoji}</span>
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{g.title}</h2>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {g.tag}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{g.desc}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-brand-600 dark:text-brand-400">
                  Jouer →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Records */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Record Mot Mystère", value: `${records.motmystere}/5`, emoji: "🔤" },
          { label: "Record Intrus", value: `${records.intrus}/10`, emoji: "🔎" },
          { label: "Parties jouées", value: records.played, emoji: "🎮" },
        ].map((r) => (
          <div
            key={r.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-2xl">{r.emoji}</div>
            <p className="mt-1 text-2xl font-extrabold">{r.value}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {r.label}
            </p>
          </div>
        ))}
      </section>

      {/* Cahier de réussites */}
      <section>
        <h2 className="text-center text-2xl font-bold">⭐ Mon cahier de réussites</h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          {unlocked.length} sticker{unlocked.length > 1 ? "s" : ""} sur {STICKERS.length}{" "}
          débloqué{unlocked.length > 1 ? "s" : ""}
        </p>

        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {STICKERS.map((s) => {
            const got = unlocked.includes(s.id);
            return (
              <div
                key={s.id}
                className={`rounded-2xl border p-4 text-center transition ${
                  got
                    ? "border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 dark:border-amber-500/40 dark:from-amber-500/10 dark:to-yellow-500/10"
                    : "border-dashed border-slate-300 opacity-60 dark:border-slate-700"
                }`}
              >
                <div className={`text-3xl ${got ? "" : "grayscale"}`}>
                  {got ? s.emoji : "🔒"}
                </div>
                <p className="mt-2 text-sm font-bold">{got ? s.name : "???"}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">{s.how}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
