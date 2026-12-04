import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Loja" };

export default function LojaPage() {
  return (
    <>
      <h1>Loja</h1>
      <EmDesenvolvimento />
    </>
  );
}
