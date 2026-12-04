// Ajuste aqui os pesos, limites e faixas do modelo de carga.
export const workloadConfig = {
  commitment: {
    pointsPerHour: 2,
    maxHoursPerDay: 8,
    minutesPerHour: 60,
    millisecondsPerMinute: 60_000,
    allDayPoints: 2,
  },
  taskPoints: {
    fazer_agora: 3,
    planejar: 2,
    delegar: 1,
    eliminar: 1,
    inbox: 2,
  },
  overdue: { pointsPerTask: 1, maxPoints: 5 },
  habitPoints: 0.5,
  decimalPrecisionFactor: 100,
  referenceCapacity: 16,
  levels: {
    low: { maxExclusive: 4, label: "Pouca atividade" },
    adequate: { maxExclusive: 10, label: "Carga adequada" },
    high: { maxExclusive: 14, label: "Muita atividade" },
    overload: { label: "Sobrecarga" },
  },
} as const;

export type WorkloadLevel = keyof typeof workloadConfig.levels;
