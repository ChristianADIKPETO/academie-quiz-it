import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import QuizPlayer from "@/components/QuizPlayer";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string; count?: string }>;
};

export default async function QuizPage({ params, searchParams }: Props) {
  const user = await getCurrentUser();
  const { slug } = await params;
  const sp = await searchParams;

  if (!user) redirect(`/login?next=/quiz/${slug}`);

  const isMix = slug === "mix" || slug === "grand-mix";
  const theme = isMix
    ? null
    : await prisma.theme.findUnique({ where: { slug } });

  if (!isMix && !theme) notFound();

  const mode = sp.mode === "exam" ? "EXAM" : "LEARNING";
  const count = Math.min(Math.max(Number(sp.count) || 10, 5), 50);

  const title = isMix ? "Grand Mix" : theme!.name;
  const icon = isMix ? "🎲" : theme!.icon;
  const color = isMix ? "#6366f1" : theme!.color;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="grid h-12 w-12 place-items-center rounded-2xl text-2xl shadow-md"
            style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55` }}
          >
            {icon}
          </span>
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-slate-500">
              {mode === "EXAM" ? "⏱️ Mode examen chronométré" : "💡 Mode apprentissage"}
            </p>
          </div>
        </div>
      </div>

      <QuizPlayer
        slug={slug}
        isMix={isMix}
        title={title}
        color={color}
        mode={mode}
        count={count}
      />
    </div>
  );
}
