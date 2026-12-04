import Link from "next/link";
import { getRewards } from "@/features/recompensas/queries";
import { levelInfo } from "@/features/recompensas/levels";

export async function HomeRewards() {
  const rewards = await getRewards();
  const level = levelInfo(rewards.total_xp);
  const format = new Intl.NumberFormat("pt-BR");
  return (
    <section
      className="home-block home-rewards"
      aria-labelledby="home-rewards-title"
    >
      <div className="home-block-heading">
        <h2 id="home-rewards-title">Seu nível</h2>
        <Link href="/recompensas">Ver recompensas</Link>
      </div>
      <div className="home-rewards-summary">
        <strong>Nível {format.format(level.nivel)}</strong>
        <progress
          aria-label={`Progresso até o nível ${format.format(level.nivel + 1)}`}
          max={level.xpParaProximo}
          value={level.xpNoNivel}
        />
        <span>
          {format.format(level.xpNoNivel)} de{" "}
          {format.format(level.xpParaProximo)} XP para o nível{" "}
          {format.format(level.nivel + 1)}
        </span>
        <span>{format.format(rewards.coins)} moedas</span>
      </div>
    </section>
  );
}
