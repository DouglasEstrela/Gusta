import type { HomeData } from "@/features/inicio/queries";

export async function readHomeData(data: Promise<HomeData>) {
  try {
    return await data;
  } catch {
    return null;
  }
}

export function HomeBlockUnavailable() {
  return <p role="alert">Este bloco não está disponível no momento.</p>;
}
