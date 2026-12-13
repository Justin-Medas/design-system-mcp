const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const date = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatCurrency(amount: number): string {
  return currency.format(amount);
}

export function formatPercent(ratio: number): string {
  return percent.format(ratio);
}

export function formatDate(iso: string): string {
  return date.format(new Date(iso));
}
