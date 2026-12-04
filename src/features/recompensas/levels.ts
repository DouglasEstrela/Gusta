export function xpParaNivel(nivel: number) {
  const normalized = Math.max(1, Math.floor(nivel));
  return 50 * (normalized - 1) ** 2;
}

export function levelInfo(totalXp: number) {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0;
  const nivel = 1 + Math.floor(Math.sqrt(safeXp / 50));
  const inicioNivel = xpParaNivel(nivel);
  const xpParaProximo = xpParaNivel(nivel + 1) - inicioNivel;
  const xpNoNivel = safeXp - inicioNivel;
  return {
    nivel,
    xpNoNivel,
    xpParaProximo,
    progresso: Math.min(1, Math.max(0, xpNoNivel / xpParaProximo)),
  };
}
