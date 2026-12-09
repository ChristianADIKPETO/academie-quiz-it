"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

/**
 * Cadenas « mode parents / prof » : le back-office demande un code secret
 * avant de s'afficher (même si l'utilisateur est déjà connecté en ADMIN).
 * Une fois validé, la session reste ouverte jusqu'à la fermeture de l'onglet.
 */

const CODE = "prof2026"; // 🔒 à changer ici
const SESSION_KEY = "aqit_admin_unlocked";

export default function AdminGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      setUnlocked(sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      setUnlocked(false);
    }
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  function check(e: FormEvent) {
    e.preventDefault();
    if (input.trim().toLowerCase() === CODE) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      setUnlocked(true);
      return;
    }
    setError(true);
    setShake(true);
    setTimeout(() => setShake(false), 250);
  }

  if (unlocked === null) {
    return (
      <div className="grid place-items-center p-16">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="text-5xl">🔐</div>
        <h1 className="mt-3 text-2xl font-bold">Espace enseignant</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Ce code est réservé aux parents et aux profs. Demande-le à l'adulte… ou
          trouve-le dans le guide !
        </p>

        <form onSubmit={check} className="mt-6 space-y-3">
          <input
            ref={inputRef}
            type="password"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="Code secret"
            className={`w-full rounded-xl border px-4 py-3 text-center font-mono tracking-widest outline-none transition ${
              shake ? "animate-[shake_0.25s]" : ""
            } ${
              error
                ? "border-rose-400 focus:border-rose-500"
                : "border-slate-300 focus:border-brand-500 dark:border-slate-700"
            }`}
          />
          {error && (
            <p className="text-sm font-semibold text-rose-600">
              ❌ Code incorrect — réessaie.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
          >
            Déverrouiller
          </button>
        </form>

        <p className="mt-4 text-xs text-slate-400">
          Indice : le nom du Dr Sourire + l'année…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
