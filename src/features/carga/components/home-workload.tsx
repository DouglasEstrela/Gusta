import Link from "next/link";
import { workloadConfig } from "@/features/carga/config";
import { getWorkloadData } from "@/features/carga/queries";

export async function HomeWorkload() {
  const { days } = await getWorkloadData();
  const today = days[0];
  return (
    <section
      className="home-block home-workload"
      aria-labelledby="home-workload-title"
    >
      <div className="home-block-heading">
        <h2 id="home-workload-title">Carga de hoje</h2>
        <Link href="/carga">Ver detalhes</Link>
      </div>
      <div className="home-workload-summary">
        <strong>{today.label}</strong>
        <meter
          aria-label={`Carga de hoje: ${today.label}`}
          min={0}
          max={workloadConfig.referenceCapacity}
          low={workloadConfig.levels.low.maxExclusive}
          high={workloadConfig.levels.high.maxExclusive}
          optimum={
            (workloadConfig.levels.low.maxExclusive +
              workloadConfig.levels.adequate.maxExclusive) /
            2
          }
          value={Math.min(today.points, workloadConfig.referenceCapacity)}
        >
          {today.points}
        </meter>
        <span>
          {new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(
            today.points,
          )}{" "}
          de {workloadConfig.referenceCapacity} pontos
        </span>
      </div>
    </section>
  );
}
