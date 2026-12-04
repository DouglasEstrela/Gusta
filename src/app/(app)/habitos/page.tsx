import type { Metadata } from "next";
import { EmDesenvolvimento } from "@/components/em-desenvolvimento";

export const metadata: Metadata = { title: "Hábitos" };

export default function HabitosPage() {
  return (
    <>
      <h1>Hábitos</h1>
      <EmDesenvolvimento />
    </>
  );
}
