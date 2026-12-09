import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Flashcards from "@/components/Flashcards";

export const dynamic = "force-dynamic";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/flashcards");

  const themes = await prisma.theme.findMany({
    select: { name: true, slug: true, icon: true, color: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold">📇 Flashcards</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Lis la question, formule ta réponse à voix haute, puis retourne la carte pour
          vérifier.
        </p>
      </div>

      <Flashcards themes={themes} />
    </div>
  );
}
