import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

/**
 * POST /api/admin/import
 * Import en masse au format JSON :
 * [{ "theme": "javascript", "statement": "...", "choices": ["..",".."],
 *    "answerIndex": 0, "explanation": "...", "difficulty": "Moyen" }]
 */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  const items = Array.isArray(payload) ? payload : (payload as { questions?: unknown[] }).questions;
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Aucune question à importer." }, { status: 400 });
  }

  const themes = await prisma.theme.findMany();
  const bySlug = new Map(themes.map((t) => [t.slug, t]));
  const byName = new Map(themes.map((t) => [t.name.toLowerCase(), t]));

  let imported = 0;
  const failures: { index: number; reason: string }[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i] as Record<string, unknown>;
    try {
      const themeRef = String(item.theme ?? "").toLowerCase();
      const theme =
        bySlug.get(themeRef) ?? byName.get(themeRef) ??
        bySlug.get(String(item.themeSlug ?? "").toLowerCase());

      const statement = String(item.statement ?? "").trim();
      const choices = Array.isArray(item.choices) ? item.choices.map(String) : [];
      const answerIndex = Number(item.answerIndex);
      const explanation = String(item.explanation ?? "").trim();

      if (!theme) throw new Error(`thème inconnu : ${item.theme}`);
      if (!statement) throw new Error("énoncé manquant");
      if (choices.length < 2) throw new Error("moins de 2 propositions");
      if (!Number.isInteger(answerIndex) || answerIndex >= choices.length)
        throw new Error("answerIndex hors limite");
      if (!explanation) throw new Error("explication manquante");

      await prisma.question.create({
        data: {
          themeId: theme.id,
          statement,
          choices: JSON.stringify(choices),
          answerIndex,
          explanation,
          difficulty: String(item.difficulty ?? "Moyen"),
        },
      });
      imported++;
    } catch (e) {
      failures.push({ index: i, reason: (e as Error).message });
    }
  }

  return NextResponse.json({ imported, total: items.length, failures });
}
