import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { percent } from "@/lib/quiz";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  const themes = await prisma.theme.findMany({
    include: { _count: { select: { questions: true } } },
    orderBy: { name: "asc" },
  });

  const questionCount = themes.reduce((acc, t) => acc + t._count.questions, 0);

  // Mes performances par thème
  const myAttempts = user
    ? await prisma.attempt.findMany({
        where: { userId: user.id, themeId: { not: null } },
        select: { themeId: true, score: true, total: true },
      })
    : [];

  const stats = new Map<number, { attempts: number; score: number; total: number }>();
  for (const a of myAttempts) {
    const cur = stats.get(a.themeId!) ?? { attempts: 0, score: 0, total: 0 };
    cur.attempts += 1;
    cur.score += a.score;
    cur.total += a.total;
    stats.set(a.themeId!, cur);
  }

  const totalAttempts = myAttempts.length;

  return (
    <div className="space-y-16">
      {/* ————— Hero ————— */}
      <section className="pt-6 text-center sm:pt-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
          🎓 Plateforme de quiz "IT"
        </span>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
          Apprends l'informatique{" "}
          <span className="bg-gradient-to-r from-brand-600 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
            par le quiz
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          Teste tes connaissances sur le web, les bases de données, les réseaux ou la
          cybersécurité. Corrigées et expliquées question par question, avec un suivi de ta
          progression.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/quiz/mix"
            className="rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700"
          >
            🚀 Lancer un Grand Mix
          </Link>
          <Link
            href="#themes"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Parcourir les thèmes
          </Link>
          <Link
            href="/jeux"
            className="rounded-xl border border-amber-300 bg-amber-50 px-6 py-3 text-base font-semibold text-amber-700 transition hover:-translate-y-0.5 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300"
          >
            🎮 Salle de jeux
          </Link>
        </div>

        {/* Statistiques */}
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "thèmes", value: themes.length },
            { label: "questions", value: questionCount },
            { label: "modes de jeu", value: 2 },
            ...(user
              ? [{ label: "mes tentatives", value: totalAttempts }]
              : [{ label: "membres", value: "∞" }]),
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <dt className="text-2xl font-bold text-slate-900 dark:text-white">
                {s.value}
              </dt>
              <dd className="text-xs uppercase tracking-wide text-slate-500">
                {s.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ————— Deux modes ————— */}
      <section className="grid gap-4 sm:grid-cols-2">
        {[
          {
            emoji: "💡",
            title: "Mode Apprentissage",
            desc: "Correction et explication affichées après chaque réponse. Idéal pour découvrir un sujet.",
            href: "/quiz/mix?mode=learning",
          },
          {
            emoji: "⏱️",
            title: "Mode Examen",
            desc: "Chronomètre, aucune correction en cours de route, note finale. Idéal pour se mettre la pression.",
            href: "/quiz/mix?mode=exam",
          },
        ].map((m) => (
          <Link
            key={m.title}
            href={m.href}
            className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-400 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-3xl">{m.emoji}</div>
            <h3 className="mt-3 text-xl font-bold">{m.title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
            <span className="mt-4 inline-block text-sm font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-400">
              Commencer →
            </span>
          </Link>
        ))}
      </section>

      {/* ————— Catalogue des thèmes ————— */}
      <section id="themes">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Catalogue des quiz</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Choisis un thème, ou lance un Grand Mix si tu te sens audacieux.
            </p>
          </div>
          <Link
            href="/quiz/mix"
            className="hidden shrink-0 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-brand-400 sm:block dark:border-slate-700"
          >
            🎲 Grand Mix
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => {
            const s = stats.get(theme.id);
            const acc = s && s.total ? percent(s.score, s.total) : null;

            return (
              <Link
                key={theme.id}
                href={`/quiz/${theme.slug}`}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >
                <div
                  className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40"
                  style={{ backgroundColor: theme.color }}
                />
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{theme.icon}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {theme.difficulty}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold">{theme.name}</h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-600 dark:text-slate-400">
                  {theme.description}
                </p>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>📝 {theme._count.questions} questions</span>
                  {acc !== null && (
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Moy. {acc} %
                    </span>
                  )}
                </div>

                {acc !== null && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="bar-fill h-full rounded-full"
                      style={{ width: `${acc}%`, backgroundColor: theme.color }}
                    />
                  </div>
                )}

                <div className="mt-4 text-sm font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-400">
                  Commencer le quiz →
                </div>
              </Link>
            );
          })}
        </div>

        {themes.length === 0 && (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            Aucun thème pour l'instant — exécute <code>npm run db:seed</code> pour
            charger le contenu.
          </p>
        )}
      </section>
    </div>
  );
}
