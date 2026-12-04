import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Matriz" };

export default function MatrizPage() {
  return (
    <>
      <h1>Matriz</h1>
      <EmDesenvolvimento />
    </>
  );
}
