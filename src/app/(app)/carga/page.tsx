import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Carga de atividades" };

export default function CargaPage() {
  return (
    <>
      <h1>Carga de atividades</h1>
      <EmDesenvolvimento />
    </>
  );
}
