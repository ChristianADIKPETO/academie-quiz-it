import { NextResponse } from "next/server";
import { getCurrentUser } from "./auth";

/**
 * Garde d'administration : à appeler en début de handler.
 * Retourne soit { user }, soit { error } (réponse 403 à renvoyer telle quelle).
 */
export async function requireAdmin(): Promise<
  { user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { user: null, error: NextResponse.json({ error: "Accès refusé." }, { status: 403 }) };
  }
  return { user, error: null };
}
