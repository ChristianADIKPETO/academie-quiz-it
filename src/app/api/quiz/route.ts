import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { shuffle } from "@/lib/quiz";

/**
 * GET /api/quiz?slug=javascript&count=10&difficulty=Moyen
 * Retourne un tirage de questions (sans filtre de thème si slug=mix).
 */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const count = Math.min(Number(searchParams.get("count")) || 10, 50);
  const difficulty = searchParams.get("difficulty") || undefined;

  const where: Record<string, unknown> = {};
  if (difficulty) where.difficulty = difficulty;
  if (slug && slug !== "mix" && slug !== "grand-mix") {
    const theme = await prisma.theme.findUnique({ where: { slug } });
    if (!theme) {
      return NextResponse.json({ error: "Thème introuvable." }, { status: 404 });
    }
    where.themeId = theme.id;
  }

  const pool = await prisma.question.findMany({
    where,
    include: { theme: { select: { name: true, slug: true, icon: true } } },
  });

  if (pool.length === 0) {
    return NextResponse.json(
      { error: "Aucune question disponible pour ce critère." },
      { status: 404 }
    );
  }

  const picked = shuffle(pool).slice(0, count);

  const questions = picked.map((q) => ({
    id: q.id,
    statement: q.statement,
    choices: JSON.parse(q.choices) as string[],
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    difficulty: q.difficulty,
    theme: q.theme,
  }));

  return NextResponse.json({ questions, total: pool.length });
}
