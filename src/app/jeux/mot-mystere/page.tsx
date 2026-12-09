import type { Metadata } from "next";
import MotMystere from "@/components/games/MotMystere";

export const metadata: Metadata = { title: "Le Mot Mystère" };

export default function Page() {
  return <MotMystere />;
}
