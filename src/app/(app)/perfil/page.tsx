import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Perfil" };

export default function PerfilPage() {
  return (
    <>
      <h1>Perfil</h1>
      <EmDesenvolvimento />
    </>
  );
}
