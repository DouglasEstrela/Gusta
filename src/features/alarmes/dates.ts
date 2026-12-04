import { zonedDateTimeToIso } from "../agenda/recurrence";

export function localReminderToIso(
  date: string,
  time: string,
  timezone: string,
) {
  return zonedDateTimeToIso(date, time, timezone);
}

export function isFutureReminder(instant: string, now = new Date()) {
  return Date.parse(instant) > now.getTime();
}

export function repeatLabel(repeat: string) {
  if (repeat === "daily") return "Todos os dias";
  if (repeat === "weekly") return "Toda semana";
  return "Não repete";
}

export function formatReminderDate(instant: string, timezone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(instant));
}

export function base64UrlToBytes(value: string) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function bytesToBase64Url(value: ArrayBuffer) {
  const bytes = new Uint8Array(value);
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
