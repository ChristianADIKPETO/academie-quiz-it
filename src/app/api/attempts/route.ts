import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { PASS_THRESHOLD, percent } from "@/lib/quiz";

type Incoming = {
  questionId: number;
  chosenIndex: number;
};

/**
 * POST /api/attempts
 * Enregistre une tentative. Le score est recalculé côté serveur
 * (la vérité vient toujours de la base, jamais du client).
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { themeSlug = null, mode = "LEARNING", duration = 0, answers = [] } = body as {
      themeSlug?: string | null;
      mode?: string;
      duration?: number;
      answers?: Incoming[];
    };

    if (!Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json({ error: "Réponses manquantes." }, { status: 400 });
    }

    const ids = answers.map((a) => a.questionId);
    const rows = await prisma.question.findMany({ where: { id: { in: ids } } });
    const byId = new Map(rows.map((r) => [r.id, r]));

    const verified = answers
      .map((a) => {
        const q = byId.get(a.questionId);
        if (!q) return null;
        const isCorrect = a.chosenIndex === q.answerIndex;
        return { questionId: q.id, chosenIndex: a.chosenIndex, isCorrect };
      })
      .filter(Boolean) as { questionId: number; chosenIndex: number; isCorrect: boolean }[];

    if (verified.length === 0) {
      return NextResponse.json({ error: "Aucune réponse valide." }, { status: 400 });
    }

    const theme = themeSlug
      ? await prisma.theme.findUnique({ where: { slug: themeSlug } })
      : null;

    const score = verified.filter((a) => a.isCorrect).length;
    const total = verified.length;
    const pct = percent(score, total);

    const attempt = await prisma.attempt.create({
      data: {
        userId: user.id,
        themeId: theme?.id ?? null,
        mode: mode === "EXAM" ? "EXAM" : "LEARNING",
        score,
        total,
        duration: Math.max(0, Math.round(duration)),
        answers: { create: verified },
      },
    });

    // Certificat si ≥ 80 % et sur un thème précis (pct est en 0-100)
    let certificate = null;
    if (theme && pct >= PASS_THRESHOLD * 100 && total >= 5) {
      certificate = await prisma.certificate.create({
        data: {
          userId: user.id,
          themeId: theme.id,
          score,
          total,
          code: `QIT-${theme.slug.slice(0, 3).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
        },
        include: { theme: { select: { name: true, slug: true } } },
      });
    }

    return NextResponse.json({ attemptId: attempt.id, score, total, pct, certificate });
  } catch (e) {
    console.error("attempts error", e);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

/** GET /api/attempts — l'historique de l'utilisateur connecté. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const attempts = await prisma.attempt.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { theme: { select: { name: true, slug: true, icon: true } } },
  });

  return NextResponse.json({ attempts });
}
