"use client";

import { useSessionCourante } from "@/components/protection/ContexteSession";
import { CarteApparence } from "./CarteApparence";
import { CarteDonneesDemo } from "./CarteDonneesDemo";
import { CarteMotDePasse } from "./CarteMotDePasse";
import { CarteProfil } from "./CarteProfil";

export function PageParametres() {
  const { role } = useSessionCourante();

  return (
    <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-2">
      <CarteProfil />
      <CarteMotDePasse />
      <CarteApparence />
      {role === "super_admin" && <CarteDonneesDemo />}
    </div>
  );
}
