import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Caixa de entrada" };

export default function CaixaDeEntradaPage() {
  return (
    <>
      <h1>Caixa de entrada</h1>
      <EmDesenvolvimento />
    </>
  );
}
