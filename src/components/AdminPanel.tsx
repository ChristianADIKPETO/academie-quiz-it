"use client";

import { useCallback, useEffect, useState } from "react";

type Theme = { id: number; name: string; slug: string; icon: string };

type AdminQuestion = {
  id: number;
  statement: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  difficulty: string;
  themeId: number;
  theme: { name: string; slug: string; icon: string };
};

const EMPTY = {
  statement: "",
  choices: ["", "", "", ""],
  answerIndex: 0,
  explanation: "",
  difficulty: "Moyen",
  themeId: 0,
};

export default function AdminPanel({ themes }: { themes: Theme[] }) {
  const [tab, setTab] = useState<"list" | "create" | "import">("list");
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ...EMPTY, themeId: themes[0]?.id ?? 0 });
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = filter ? `?theme=${encodeURIComponent(filter)}` : "";
    const res = await fetch(`/api/admin/questions${qs}`, { cache: "no-store" });
    const data = await res.json();
    setQuestions(data.questions ?? []);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  function notify(type: "ok" | "err", text: string) {
    setMessage({ type, text });
    window.setTimeout(() => setMessage(null), 4000);
  }

  async function createQuestion(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return notify("err", data.error ?? "Erreur.");
    notify("ok", "Question créée ✅");
    setForm({ ...EMPTY, themeId: form.themeId });
    await load();
  }

  async function removeQuestion(id: number) {
    if (!confirm("Supprimer cette question ?")) return;
    await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
    notify("ok", "Question supprimée");
    await load();
  }

  async function importJson(raw: string) {
    try {
      const payload = JSON.parse(raw);
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return notify("err", data.error ?? "Import impossible.");
      notify(
        "ok",
        `${data.imported}/${data.total} questions importées${
          data.failures?.length ? ` (${data.failures.length} rejetées)` : ""
        }`
      );
      await load();
    } catch {
      notify("err", "JSON invalide.");
    }
  }

  const sample = JSON.stringify(
    [
      {
        theme: "javascript",
        statement: "Que retourne typeof null ?",
        choices: ['"null"', '"object"', '"undefined"', '"boolean"'],
        answerIndex: 1,
        explanation: "Un bug historique de JavaScript : typeof null vaut 'object'.",
        difficulty: "Facile",
      },
    ],
    null,
    2
  );

  return (
    <div>
      {message && (
        <div
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mb-5 flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            ["list", "📋 Questions"],
            ["create", "➕ Créer"],
            ["import", "📥 Import JSON"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === key
                ? "bg-brand-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ——— Liste ——— */}
      {tab === "list" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mb-4 rounded-xl border border-slate-300 bg-transparent px-4 py-2 text-sm dark:border-slate-700"
          >
            <option value="">Tous les thèmes</option>
            {themes.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.icon} {t.name}
              </option>
            ))}
          </select>

          {loading ? (
            <p className="text-sm text-slate-500">Chargement…</p>
          ) : questions.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune question.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {questions.map((q) => (
                <li key={q.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{q.statement}</p>
                      <p className="text-xs text-slate-500">
                        {q.theme.icon} {q.theme.name} · {q.difficulty} · bonne réponse :{" "}
                        <b>{q.choices[q.answerIndex]}</b>
                      </p>
                    </div>
                    <button
                      onClick={() => removeQuestion(q.id)}
                      className="shrink-0 text-xs text-rose-500 hover:underline"
                    >
                      Supprimer
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ——— Création ——— */}
      {tab === "create" && (
        <form
          onSubmit={createQuestion}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Thème</label>
            <select
              value={form.themeId}
              onChange={(e) => setForm({ ...form, themeId: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 dark:border-slate-700"
            >
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Énoncé</label>
            <textarea
              required
              rows={3}
              value={form.statement}
              onChange={(e) => setForm({ ...form, statement: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 dark:border-slate-700"
              placeholder="Quelle est la complexité moyenne d'une recherche dans un tableau trié ?"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Propositions (coche la bonne)
            </label>
            <div className="space-y-2">
              {form.choices.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="correct"
                    checked={form.answerIndex === i}
                    onChange={() => setForm({ ...form, answerIndex: i })}
                    aria-label={`Proposition ${i + 1} est la bonne réponse`}
                  />
                  <input
                    required
                    value={c}
                    onChange={(e) => {
                      const next = [...form.choices];
                      next[i] = e.target.value;
                      setForm({ ...form, choices: next });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2 text-sm dark:border-slate-700"
                    placeholder={`Proposition ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Explication</label>
              <textarea
                required
                rows={2}
                value={form.explanation}
                onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm dark:border-slate-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Difficulté</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 dark:border-slate-700"
              >
                <option>Facile</option>
                <option>Moyen</option>
                <option>Difficile</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700"
          >
            Enregistrer la question
          </button>
        </form>
      )}

      {/* ——— Import ——— */}
      {tab === "import" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Colle un tableau JSON d'un seul tenant. Le champ{" "}
            <code>theme</code> correspond au slug ou au nom du thème.
          </p>
          <ImportBox onImport={importJson} sample={sample} />
        </div>
      )}
    </div>
  );
}

function ImportBox({
  onImport,
  sample,
}: {
  onImport: (raw: string) => void;
  sample: string;
}) {
  const [raw, setRaw] = useState("");
  return (
    <>
      <textarea
        rows={12}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        className="mt-3 w-full rounded-xl border border-slate-300 bg-transparent p-4 font-mono text-xs dark:border-slate-700"
        placeholder={sample}
      />
      <div className="mt-3 flex gap-3">
        <button
          onClick={() => onImport(raw)}
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Importer
        </button>
        <button
          onClick={() => setRaw(sample)}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold dark:border-slate-700"
        >
          Voir un exemple
        </button>
      </div>
    </>
  );
}
