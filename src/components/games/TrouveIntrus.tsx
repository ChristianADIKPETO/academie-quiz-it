"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { INTRUDERS, type IntruderGroup } from "@/data/games";
import { getRecords, saveRecord } from "@/lib/records";
import { speak } from "@/lib/speech";
import { launchConfetti } from "@/lib/confetti";
import { unlock } from "@/lib/stickers";

const ROUNDS = 10;
type Status = "idle" | "playing" | "answered" | "finished";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TrouveIntrus() {
  const [status, setStatus] = useState<Status>("idle");
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [group, setGroup] = useState<IntruderGroup | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [jokers, setJokers] = useState(1);
  const [record, setRecord] = useState(0);
  const [isRecord, setIsRecord] = useState(false);

  useEffect(() => setRecord(getRecords().intrus), []);

  const nextGroup = useMemo(() => {
    let pool = INTRUDERS;
    return () => {
      const pickedGroup = pool[Math.floor(Math.random() * pool.length)];
      pool = pool.filter((g) => g !== pickedGroup);
      if (pool.length === 0) pool = INTRUDERS;
      return pickedGroup;
    };
  }, []);

  function start() {
    setRound(1);
    setScore(0);
    setJokers(1);
    setIsRecord(false);
    deal();
  }

  function deal() {
    const g = nextGroup();
    setGroup(g);
    setChoices(shuffle([g.intruder, ...g.others]));
    setPicked(null);
    setEliminated([]);
    setStatus("playing");
  }

  function pick(item: string) {
    if (status !== "playing" || !group || eliminated.includes(item)) return;
    setPicked(item);
    setStatus("answered");
    if (item === group.intruder) {
      setScore((s) => s + 1);
      speak("Bonne réponse !");
    } else {
      speak(`Raté, c'était ${group.intruder}`);
    }
  }

  function useJoker() {
    if (jokers <= 0 || status !== "playing" || !group) return;
    const wrongChoices = choices.filter(
      (c) => c !== group.intruder && c !== picked
    );
    const victim = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
    setEliminated((e) => [...e, victim]);
    setJokers(0);
  }

  function next() {
    if (round >= ROUNDS) {
      setStatus("finished");
      const newRecord = saveRecord("intrus", score);
      setRecord(Math.max(record, score));
      setIsRecord(newRecord);
      if (score >= 8) unlock("intrus-8");
      if (newRecord) unlock("intrus-record");
      if (newRecord || score >= 8) launchConfetti(100);
      speak(`Partie terminée ! ${score} bonnes réponses sur ${ROUNDS}`);
      return;
    }
    setRound((r) => r + 1);
    deal();
  }

  if (status === "idle" || status === "finished") {
    const finished = status === "finished";
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="text-5xl">🔎</div>
        <h2 className="mt-3 text-2xl font-bold">Trouvez l'intrus</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {finished
            ? `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${ROUNDS} !`
            : "Quatre éléments vont ensemble… lequel n'a rien à faire là ?"}
        </p>

        {finished && (
          <p className={`mt-3 text-lg font-bold ${isRecord ? "text-amber-600" : "text-brand-600"}`}>
            {isRecord ? "🏆 NOUVEAU RECORD !" : `Meilleur score : ${Math.max(record, score)}`}
          </p>
        )}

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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="font-semibold">Manche {round} / {ROUNDS}</span>
        <span className="text-slate-500">Score : <b className="text-brand-600">{score}</b></span>
        <button
          onClick={useJoker}
          disabled={jokers === 0 || status !== "playing"}
          className="rounded-lg bg-amber-100 px-3 py-1.5 font-semibold text-amber-700 disabled:opacity-40 dark:bg-amber-500/20 dark:text-amber-300"
        >
          🃏 Joker {jokers > 0 ? "(1)" : "(utilisé)"}
        </button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm uppercase tracking-wide text-slate-400">Catégorie</p>
        <h3 className="mt-1 text-xl font-bold">{group?.category}</h3>
        <p className="mt-1 text-sm text-slate-500">
          Clique sur l'élément qui <b>n'appartient pas</b> à cette catégorie.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {choices.map((item) => {
            const isEliminated = eliminated.includes(item);
            const isIntruder = group?.intruder === item;
            const isPicked = picked === item;
            const revealed = status === "answered";

            let cls = "border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-950/50";
            if (isEliminated) cls = "border-slate-200 bg-slate-50 opacity-30 dark:border-slate-800";
            if (revealed && isIntruder) cls = "border-emerald-400 bg-emerald-50 dark:border-emerald-500/50 dark:bg-emerald-500/10";
            if (revealed && isPicked && !isIntruder) cls = "border-rose-400 bg-rose-50 dark:border-rose-500/50 dark:bg-rose-500/10";
            if (revealed && !isIntruder && !isPicked) cls = "border-slate-200 opacity-60 dark:border-slate-700";

            return (
              <button
                key={item}
                onClick={() => pick(item)}
                disabled={isEliminated || revealed}
                className={`rounded-2xl border p-4 text-base font-semibold transition ${cls}`}
              >
                {item}
                {revealed && isIntruder && <span className="ml-2">✅</span>}
                {revealed && isPicked && !isIntruder && <span className="ml-2">❌</span>}
                {revealed && !isIntruder && !isPicked && isIntruder && null}
              </button>
            );
          })}
        </div>

        {status === "answered" && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <p className="font-semibold">
              {picked === group?.intruder ? "✅ Bien vu !" : "❌ Raté !"} L'intrus était{" "}
              <b>{group?.intruder}</b>
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{group?.why}</p>
            <button
              onClick={next}
              className="mt-4 rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
            >
              {round >= ROUNDS ? "🏁 Voir mon score" : "Manche suivante →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
