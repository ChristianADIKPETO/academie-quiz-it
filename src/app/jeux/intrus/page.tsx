import type { Metadata } from "next";
import TrouveIntrus from "@/components/games/TrouveIntrus";

export const metadata: Metadata = { title: "Trouvez l'intrus" };

export default function Page() {
  return <TrouveIntrus />;
}
