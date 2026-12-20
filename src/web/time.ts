/** Časové pomůcky ligového dne (Europe/Prague), port z webu (lib/format.ts). */

export const LEAGUE_TIMEZONE = "Europe/Prague";

/** Posun Europe/Prague vůči UTC v minutách pro daný okamžik (CET/CEST). */
function pragueOffsetMinutes(reference: Date): number {
  const label = new Intl.DateTimeFormat("en-US", { timeZone: LEAGUE_TIMEZONE, timeZoneName: "longOffset" })
    .formatToParts(reference)
    .find((part) => part.type === "timeZoneName")?.value;
  const match = label?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return 60;
  return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
}

/** „RRRR-MM-DDTHH:mm“ v pražském čase → ISO okamžik. */
export function pragueInputToIso(localValue: string): string {
  const asIfUtc = new Date(`${localValue}:00Z`).getTime();
  const firstGuess = asIfUtc - pragueOffsetMinutes(new Date(asIfUtc)) * 60_000;
  const refined = asIfUtc - pragueOffsetMinutes(new Date(firstGuess)) * 60_000;
  return new Date(refined).toISOString();
}

/** Konec ligového dne (Europe/Prague), do kterého patří daný okamžik. */
export function pragueDayEnd(iso: string): string {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: LEAGUE_TIMEZONE }).format(new Date(iso));
  const [y, m, d] = day.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  return pragueInputToIso(`${next}T00:00`);
}

export function todayInPrague(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: LEAGUE_TIMEZONE }).format(new Date());
}
