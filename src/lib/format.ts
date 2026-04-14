// Small, pure formatting helpers shared across modules.

export function formatDate(isoDate: string): string {
  // Interpret the ISO yyyy-mm-dd as a local calendar date (no TZ shift).
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-AR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}
