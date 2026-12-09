import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

type Params = { params: Promise<{ id: string }> };

/** PUT /api/admin/questions/:id — met à jour une question. */
export async function PUT(req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const questionId = Number(id);
  if (!Number.isInteger(questionId)) {
    return NextResponse.json({ error: "Id invalide." }, { status: 400 });
  }

  const existing = await prisma.question.findUnique({ where: { id: questionId } });
  if (!existing) return NextResponse.json({ error: "Question introuvable." }, { status: 404 });

  const body = await req.json();
  const data: Record<string, unknown> = {};

  if (body.statement !== undefined) data.statement = String(body.statement).trim();
  if (body.choices !== undefined) data.choices = JSON.stringify(body.choices);
  if (body.answerIndex !== undefined) data.answerIndex = Number(body.answerIndex);
  if (body.explanation !== undefined) data.explanation = String(body.explanation).trim();
  if (body.difficulty !== undefined) data.difficulty = String(body.difficulty);
  if (body.themeId !== undefined) data.themeId = Number(body.themeId);

  const question = await prisma.question.update({ where: { id: questionId }, data });
  return NextResponse.json({ question });
}

/** DELETE /api/admin/questions/:id */
export async function DELETE(_req: Request, { params }: Params) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const questionId = Number(id);
  if (!Number.isInteger(questionId)) {
    return NextResponse.json({ error: "Id invalide." }, { status: 400 });
  }

  await prisma.question.delete({ where: { id: questionId } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
