import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

function validate(data: Record<string, unknown>) {
  const statement = String(data.statement ?? "").trim();
  const choices = Array.isArray(data.choices) ? data.choices.map(String) : [];
  const answerIndex = Number(data.answerIndex);
  const explanation = String(data.explanation ?? "").trim();
  const difficulty = String(data.difficulty ?? "Moyen");
  const themeId = Number(data.themeId);

  if (!statement) return { error: "L'énoncé est obligatoire." };
  if (choices.length < 2 || choices.length > 6)
    return { error: "Entre 2 et 6 propositions de réponse." };
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= choices.length)
    return { error: "La bonne réponse ne correspond à aucune proposition." };
  if (!explanation) return { error: "L'explication est obligatoire." };
  if (!Number.isInteger(themeId)) return { error: "Thème invalide." };

  return {
    value: {
      statement,
      choices: JSON.stringify(choices),
      answerIndex,
      explanation,
      difficulty,
      themeId,
    },
  };
}

/** GET /api/admin/questions?theme=slug — toutes les questions (admin). */
export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("theme");
  const theme = slug ? await prisma.theme.findUnique({ where: { slug } }) : null;

  if (slug && !theme) return NextResponse.json({ questions: [] });

  const questions = await prisma.question.findMany({
    where: theme ? { themeId: theme.id } : undefined,
    include: { theme: { select: { name: true, slug: true, icon: true } } },
    orderBy: { id: "desc" },
  });

  return NextResponse.json({ questions });
}

/** POST /api/admin/questions — crée une question. */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json();
  const { error: validationError, value } = validate(body);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  const question = await prisma.question.create({ data: value! });
  return NextResponse.json({ question });
}
