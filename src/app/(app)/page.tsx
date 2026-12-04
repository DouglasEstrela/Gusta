import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Início" };

export default function HomePage() {
  return (
    <>
      <h1>Início</h1>
      <EmDesenvolvimento />
    </>
  );
}
