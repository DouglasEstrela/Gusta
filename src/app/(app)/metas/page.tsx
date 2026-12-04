import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Metas" };

export default function MetasPage() {
  return (
    <>
      <h1>Metas</h1>
      <EmDesenvolvimento />
    </>
  );
}
