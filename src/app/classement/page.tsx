import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { percent } from "@/lib/quiz";

export const dynamic = "force-dynamic";
export const metadata = { title: "Classement" };

export default async function LeaderboardPage() {
  const me = await getCurrentUser();

  const groups = await prisma.attempt.groupBy({
    by: ["userId"],
    _count: { _all: true },
    _sum: { score: true, total: true },
  });

  const users = await prisma.user.findMany({
    select: { id: true, name: true },
  });
  const byId = new Map(users.map((u) => [u.id, u.name]));

  const rows = groups
    .map((g) => {
      const points = g._sum.score ?? 0;
      const answered = g._sum.total ?? 0;
      return {
        userId: g.userId,
        name: byId.get(g.userId) ?? "Anonyme",
        points,
        answered,
        accuracy: percent(points, answered),
        attempts: g._count._all,
      };
    })
    .sort((a, b) => b.points - a.points || b.accuracy - a.accuracy);

  const podium = rows.slice(0, 3);
  const myIndex = rows.findIndex((r) => r.userId === me?.id);
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">🏆 Le Mur des Stars</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Le classement se base sur le total de bonnes réponses cumulées.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-500 dark:border-slate-700">
          Aucune tentative enregistrée pour l'instant.
          <div className="mt-4">
            <Link
              href="/quiz/mix"
              className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white"
            >
              🚀 Lancer le premier quiz
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Podium */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {podium.map((r, i) => (
              <div
                key={r.userId}
                className={`rounded-3xl border p-4 text-center sm:p-6 ${
                  i === 0
                    ? "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="text-3xl">{medals[i]}</div>
                <p className="mt-2 truncate font-bold">{r.name}</p>
                <p className="text-2xl font-extrabold text-brand-600">{r.points}</p>
                <p className="text-xs text-slate-500">pts · {r.accuracy} % juste</p>
              </div>
            ))}
          </div>

          {/* Tableau */}
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Joueur</th>
                  <th className="px-4 py-3 text-right">Points</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">Réponses</th>
                  <th className="px-4 py-3 text-right">Précision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r, i) => {
                  const isMe = r.userId === me?.id;
                  return (
                    <tr
                      key={r.userId}
                      className={
                        isMe
                          ? "bg-brand-50/70 dark:bg-brand-500/10"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }
                    >
                      <td className="px-4 py-3 font-semibold">
                        {i < 3 ? medals[i] : i + 1}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {r.name}
                        {isMe && (
                          <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            TOI
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-bold">{r.points}</td>
                      <td className="hidden px-4 py-3 text-right sm:table-cell text-slate-500">
                        {r.answered}
                      </td>
                      <td className="px-4 py-3 text-right">{r.accuracy} %</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!me && (
            <p className="mt-4 text-center text-sm text-slate-500">
              <Link href="/register" className="font-semibold text-brand-600">
                Crée un compte
              </Link>{" "}
              pour apparaître dans le classement.
            </p>
          )}
          {me && myIndex === -1 && (
            <p className="mt-4 text-center text-sm text-slate-500">
              Pas encore classé —{" "}
              <Link href="/quiz/mix" className="font-semibold text-brand-600">
                lance un quiz
              </Link>{" "}
              pour entrer dans la course.
            </p>
          )}
        </>
      )}
    </div>
  );
}
