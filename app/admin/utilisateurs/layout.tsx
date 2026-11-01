import { ExigerRole } from "@/components/protection/ExigerRole";

export default function Layout({ children }: LayoutProps<"/admin/utilisateurs">) {
  return <ExigerRole role="super_admin">{children}</ExigerRole>;
}
