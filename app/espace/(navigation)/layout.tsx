import { CadreEspace } from "@/components/espace/CadreEspace";

// Groupe de routes : accueil, historique et profil partagent l'en-tête et la navigation.
// La page de changement de mot de passe reste en dehors, sans navigation.
export default function Layout({ children }: LayoutProps<"/espace">) {
  return <CadreEspace>{children}</CadreEspace>;
}
