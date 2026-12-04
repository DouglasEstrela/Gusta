import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Recompensas" };

export default function RecompensasPage() {
  return (
    <>
      <h1>Recompensas</h1>
      <EmDesenvolvimento />
    </>
  );
}
