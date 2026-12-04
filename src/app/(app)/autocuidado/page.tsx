import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Autocuidado" };

export default function AutocuidadoPage() {
  return (
    <>
      <h1>Autocuidado</h1>
      <EmDesenvolvimento />
    </>
  );
}
