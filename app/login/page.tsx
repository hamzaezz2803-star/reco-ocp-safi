import type { Metadata } from "next";
import { PageConnexion } from "@/components/connexion/PageConnexion";

export const metadata: Metadata = {
  title: "Connexion | Reco Solde",
};

export default function Page() {
  return <PageConnexion />;
}
