import { CadreAdmin } from "@/components/admin/CadreAdmin";
import { ProtectionPage } from "@/components/protection/ProtectionPage";

export default function Layout({ children }: LayoutProps<"/admin">) {
  return (
    <ProtectionPage typeSession="admin">
      <CadreAdmin>{children}</CadreAdmin>
    </ProtectionPage>
  );
}
