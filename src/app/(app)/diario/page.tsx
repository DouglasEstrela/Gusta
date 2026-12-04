import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Diário" };

export default function DiarioPage() {
  return (
    <>
      <h1>Diário</h1>
      <EmDesenvolvimento />
    </>
  );
}
