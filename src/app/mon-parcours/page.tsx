import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDuration, percent } from "@/lib/quiz";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon parcours" };

export default async function ParcoursPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/mon-parcours");

  const [attempts, certificates, favorites, themes] = await Promise.all([
    prisma.attempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { theme: { select: { name: true, slug: true, icon: true } } },
    }),
    prisma.certificate.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { theme: { select: { name: true, icon: true, color: true } } },
    }),
    prisma.favorite.count({ where: { userId: user.id } }),
    prisma.theme.findMany({
      select: { id: true, name: true, slug: true, icon: true, color: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Agrégation par thème (sur toutes les tentatives)
  const all = await prisma.attempt.findMany({
    where: { userId: user.id, themeId: { not: null } },
    select: { themeId: true, score: true, total: true },
  });

  const perTheme = new Map<number, { score: number; total: number; count: number }>();
  for (const a of all) {
    const cur = perTheme.get(a.themeId!) ?? { score: 0, total: 0, count: 0 };
    cur.score += a.score;
    cur.total += a.total;
    cur.count += 1;
    perTheme.set(a.themeId!, cur);
  }

  const answered = all.reduce((s, a) => s + a.total, 0);
  const correct = all.reduce((s, a) => s + a.score, 0);
  const accuracy = percent(correct, answered);

  const themeById = new Map(themes.map((t) => [t.id, t]));
  const progress = themes
    .map((t) => {
      const agg = perTheme.get(t.id);
      return {
        ...t,
        attempts: agg?.count ?? 0,
        pct: agg && agg.total ? percent(agg.score, agg.total) : 0,
        played: !!agg,
      };
    })
    .sort((a, b) => b.pct - a.pct);

  const best = progress.find((p) => p.played);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">📊 Mon parcours</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Salut {user.name.split(" ")[0]} — voici où tu en es.
          </p>
        </div>
        <Link
          href="/quiz/mix"
          className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          🎲 Nouveau quiz
        </Link>
      </header>

      {/* Statistiques */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "bonnes réponses", value: correct, emoji: "✅" },
          { label: "questions répondues", value: answered, emoji: "📝" },
          {
            label: "précision",
            value: `${accuracy}%`,
            emoji: "🎯",
          },
          { label: "certificats", value: certificates.length, emoji: "🎓" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-xl">{s.emoji}</div>
            <p className="mt-1 text-2xl font-extrabold">{s.value}</p>
            <p className="text-xs uppercase tracking-wide text-slate-500">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* Progression par thème */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">Maîtrise par thème</h2>
        <p className="text-sm text-slate-500">
          {best
            ? `Ton meilleur thème : ${best.icon} ${best.name}`
            : "Aucune tentative pour l'instant."}
        </p>

        <div className="mt-5 space-y-4">
          {progress.map((t) => (
            <div key={t.id}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium">
                  {t.icon} {t.name}
                </span>
                <span className="text-slate-500">
                  {t.played ? `${t.pct} % · ${t.attempts} tentative(s)` : "à jouer"}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="bar-fill h-full rounded-full"
                  style={{
                    width: `${t.pct}%`,
                    backgroundColor: t.color,
                    opacity: t.played ? 1 : 0.25,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Certificats */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">🎓 Mes certificats</h2>
          {certificates.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Obtiens 80 % ou plus sur un quiz pour décrocher un certificat.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {certificates.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-500/30 dark:bg-amber-500/10"
                >
                  <div>
                    <p className="font-semibold">
                      {c.theme.icon} {c.theme.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      code <code className="font-mono">{c.code}</code> ·{" "}
                      {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <span className="text-lg font-extrabold text-amber-600">
                    {percent(c.score, c.total)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-slate-400">⭐ {favorites} question(s) en favoris</p>
        </section>

        {/* Historique */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">🕑 Historique récent</h2>
          {attempts.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
              <Link href="/quiz/mix" className="font-semibold text-brand-600">
                Lance ton premier quiz →
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {attempts.map((a) => {
                const pct = percent(a.score, a.total);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {a.theme ? `${a.theme.icon} ${a.theme.name}` : "🎲 Grand Mix"}{" "}
                        <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] uppercase text-slate-500 dark:bg-slate-800">
                          {a.mode === "EXAM" ? "examen" : "apprentissage"}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(a.createdAt).toLocaleDateString("fr-FR")} ·{" "}
                        {formatDuration(a.duration)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-bold ${
                        pct >= 80
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : pct >= 50
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                      }`}
                    >
                      {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
