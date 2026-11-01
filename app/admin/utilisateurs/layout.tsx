import { ExigerRole } from "@/components/protection/ExigerRole";

// Rendu seulement après vérification de la session dans le navigateur :
// Next.js ne peut pas valider la navigation instantanée de ce segment.
export const instant = false;

export default function Layout({ children }: LayoutProps<"/admin/utilisateurs">) {
  return <ExigerRole role="super_admin">{children}</ExigerRole>;
}
