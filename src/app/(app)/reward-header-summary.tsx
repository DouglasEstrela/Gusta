import Link from "next/link";
import { getRewards, type UserRewards } from "@/features/recompensas/queries";
import { levelInfo } from "@/features/recompensas/levels";

export async function RewardHeaderSummary() {
  let rewards: UserRewards;
  try {
    rewards = await getRewards();
  } catch {
    return null;
  }

  const { nivel } = levelInfo(rewards.total_xp);
  const format = new Intl.NumberFormat("pt-BR");
  return (
    <p className="reward-header-summary">
      <Link href="/recompensas">
        <span>Nível {format.format(nivel)}</span>
        <span className="reward-header-summary-details">
          · {format.format(rewards.total_xp)} XP ·{" "}
          {format.format(rewards.coins)}
          moedas
        </span>
      </Link>
    </p>
  );
}
