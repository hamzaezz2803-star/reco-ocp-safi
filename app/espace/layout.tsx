import { ProtectionPage } from "@/components/protection/ProtectionPage";

export default function Layout({ children }: LayoutProps<"/espace">) {
  return <ProtectionPage typeSession="collaborateur">{children}</ProtectionPage>;
}
