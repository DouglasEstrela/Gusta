export const diaryMoods = [
  { value: 1, label: "Muito mal" },
  { value: 2, label: "Mal" },
  { value: 3, label: "Neutro" },
  { value: 4, label: "Bem" },
  { value: 5, label: "Muito bem" },
] as const;

export type DiaryMood = (typeof diaryMoods)[number]["value"];

export function moodLabel(value: number | null) {
  return diaryMoods.find((mood) => mood.value === value)?.label ?? null;
}
