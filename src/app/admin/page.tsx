import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
import AdminGate from "@/components/AdminGate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");

  const themes = await prisma.theme.findMany({
    select: { id: true, name: true, slug: true, icon: true },
    orderBy: { name: "asc" },
  });

  return (
    <AdminGate>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">🛠️ Back-office</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Crée, modifie et importe les questions de la plateforme.
          </p>
        </div>

        <AdminPanel themes={themes} />
      </div>
    </AdminGate>
  );
}
