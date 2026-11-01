import { ShieldCheck, UserRound } from "lucide-react";
import type { RoleAdmin } from "@/types";
import { libelleRole } from "@/components/admin/liens-admin";

export function BadgeRole({ role }: { role: RoleAdmin }) {
  const estSuperAdmin = role === "super_admin";
  const Icone = estSuperAdmin ? ShieldCheck : UserRound;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${
        estSuperAdmin ? "bg-debit-doux text-debit" : "bg-fond text-texte-secondaire"
      }`}
    >
      <Icone className="size-3.5" aria-hidden />
      {libelleRole(role)}
    </span>
  );
}
