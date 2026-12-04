import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Tarefas" };

export default function TarefasPage() {
  return (
    <>
      <h1>Tarefas</h1>
      <EmDesenvolvimento />
    </>
  );
}
