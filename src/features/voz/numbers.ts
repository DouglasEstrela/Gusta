import { normalize } from "./normalize";

const units: Record<string, number> = {
  zero: 0,
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  seis: 6,
  sete: 7,
  oito: 8,
  nove: 9,
  dez: 10,
  onze: 11,
  doze: 12,
  treze: 13,
  quatorze: 14,
  catorze: 14,
  quinze: 15,
  dezesseis: 16,
  dezessete: 17,
  dezoito: 18,
  dezenove: 19,
};
const tens: Record<string, number> = {
  vinte: 20,
  trinta: 30,
  quarenta: 40,
  cinquenta: 50,
  sessenta: 60,
  setenta: 70,
  oitenta: 80,
  noventa: 90,
};
const hundreds: Record<string, number> = {
  cento: 100,
  cem: 100,
  duzentos: 200,
  trezentos: 300,
  quatrocentos: 400,
  quinhentos: 500,
  seiscentos: 600,
  setecentos: 700,
  oitocentos: 800,
  novecentos: 900,
};

export function parseNumber(text: string): number | null {
  const trimmed = text.trim();
  if (/^\d+(?:[,.]\d+)?$/.test(trimmed))
    return Number(trimmed.replace(",", "."));
  const value = normalize(text);
  if (tens[value] !== undefined) return tens[value];
  if (value === "meia") return 0.5;
  if (value === "meia hora") return 0.5;
  if (value === "e meia") return 0.5;
  if (value === "e quinze") return 0.25;
  if (value === "e quarenta e cinco") return 0.75;
  if (value === "um quarto") return 0.25;
  if (value === "cem") return 100;
  if (units[value] !== undefined) return units[value];
  const words = value.split(" e ");
  if (
    words.length === 2 &&
    tens[words[0]] !== undefined &&
    units[words[1]] !== undefined
  )
    return tens[words[0]] + units[words[1]];
  if (words.length === 2 && words[0] === "meia" && words[1] === "hora")
    return 0.5;
  if (
    words.length === 2 &&
    words[0] === "e" &&
    ["quinze", "quarenta e cinco"].includes(words[1])
  )
    return words[1] === "quinze" ? 0.25 : 0.75;
  const hundred = value.match(
    /^(cento|cem|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos)(?: e (.+))?$/,
  );
  if (hundred) {
    const base = hundreds[hundred[1]];
    return base + (hundred[2] ? (parseNumber(hundred[2]) ?? 0) : 0);
  }
  return null;
}

export function parseSpokenNumber(text: string) {
  const value = normalize(text);
  const candidates = value.split(/\s+/);
  for (let size = candidates.length; size > 0; size--) {
    const parsed = parseNumber(candidates.slice(0, size).join(" "));
    if (parsed !== null)
      return { value: parsed, words: candidates.slice(0, size) };
  }
  return null;
}
