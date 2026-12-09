import type { Metadata, Viewport } from "next";
import { getCurrentUser } from "@/lib/auth";
import Nav from "@/components/Nav";
import Mascotte from "@/components/Mascotte";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Académie Quiz IT — Apprends l'informatique par le quiz",
    template: "%s · Académie Quiz IT",
  },
  description:
    "Plateforme de quiz pour réviser et tester ses connaissances en informatique : JavaScript, SQL, réseau, cybersécurité, algorithmes et plus encore.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#6366f1",
  width: "device-width",
  initialScale: 1,
};

// Évite le flash du thème clair pendant le chargement en mode sombre.
const themeScript = `
try {
  const t = localStorage.getItem("aqit-theme");
  if (t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch (e) {}
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans">
        <Nav
          user={
            user
              ? { id: user.id, name: user.name, role: user.role }
              : null
          }
        />
        <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800">
          Académie Quiz IT — projet pédagogique indépendant · Fait avec Next.js, Prisma &
          SQLite
        </footer>
        <Mascotte />
      </body>
    </html>
  );
}
