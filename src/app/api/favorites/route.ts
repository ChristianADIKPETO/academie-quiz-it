import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/** GET /api/favorites — mes questions « à revoir ». */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      question: {
        include: { theme: { select: { name: true, slug: true, icon: true } } },
      },
    },
  });

  return NextResponse.json({
    favorites: favorites.map((f) => ({
      ...f.question, // question : id, statement, choices, answerIndex, ...
      questionId: f.questionId,
      favoritedAt: f.createdAt, // date d'ajout aux favoris
      choices: JSON.parse(f.question.choices),
    })),
  });
}

/** POST /api/favorites { questionId } — ajoute ou retire des favoris. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { questionId } = await req.json();
  if (!questionId) return NextResponse.json({ error: "questionId requis." }, { status: 400 });

  const existing = await prisma.favorite.findUnique({
    where: { userId_questionId: { userId: user.id, questionId } },
  });

  if (existing) {
    await prisma.favorite.delete({
      where: { userId_questionId: { userId: user.id, questionId } },
    });
    return NextResponse.json({ favorited: false });
  }

  await prisma.favorite.create({ data: { userId: user.id, questionId } });
  return NextResponse.json({ favorited: true });
}
