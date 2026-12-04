import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Alarmes" };

export default function AlarmesPage() {
  return (
    <>
      <h1>Alarmes</h1>
      <EmDesenvolvimento />
    </>
  );
}
