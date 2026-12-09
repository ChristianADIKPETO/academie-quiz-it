import type { Metadata } from "next";
import PourquoiDocteur from "@/components/games/PourquoiDocteur";

export const metadata: Metadata = { title: "Pourquoi Docteur ?" };

export default function Page() {
  return <PourquoiDocteur />;
}
