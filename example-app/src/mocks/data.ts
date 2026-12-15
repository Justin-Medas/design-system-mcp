// Fixed mock data, as of 2026-11-30 (specs/10 §3). No clocks, no randomness.
import type { Account, Holding, Portfolio, Transaction } from "../api";

export const AS_OF = "2026-11-30";

export const accounts: Account[] = [
  { name: "Everyday Checking", mask: "•••• 1234", balance: 4218.55, available: 4018.55 },
  { name: "High-Yield Savings", mask: "•••• 5678", balance: 12840.0, available: 12840.0 },
];

// Category by merchant (specs/10 §3, OQ-14).
const CATEGORY_BY_MERCHANT: Record<string, string> = {
  "Coffee House": "Dining",
  "Pizza Place": "Dining",
  "Grocery Market": "Groceries",
  "Metro Transit": "Transport",
  "Electric Co": "Utilities",
  "Book Corner": "Shopping",
  "Hardware Hub": "Shopping",
  "Streaming Plus": "Entertainment",
};

const MERCHANTS = [
  "Coffee House",
  "Grocery Market",
  "Metro Transit",
  "Electric Co",
  "Book Corner",
  "Streaming Plus",
  "Hardware Hub",
  "Pizza Place",
];

const FIRST_DAY_UTC = Date.UTC(2026, 9, 1); // 2026-10-01
const DAY_MS = 24 * 60 * 60 * 1000;

// 40 transactions. The day offset (0 to 60) is 3 * i mod 61, which is distinct for
// i in 0..39, so every date is unique and offset 60 is 2026-11-30.
export const transactions: Transaction[] = Array.from({ length: 40 }, (_, i) => {
  const offset = (3 * i) % 61;
  return {
    id: `TXN-${String(i + 1).padStart(3, "0")}`,
    date: new Date(FIRST_DAY_UTC + offset * DAY_MS).toISOString().slice(0, 10),
    description: MERCHANTS[i % MERCHANTS.length] ?? "",
    category: CATEGORY_BY_MERCHANT[MERCHANTS[i % MERCHANTS.length] ?? ""] ?? "",
    amount: -(5 + ((7 * i) % 50)),
  };
});

export const portfolio: Portfolio = {
  asOf: AS_OF,
  totalValue: 18921.5,
  dayChange: 215.4,
  dayChangePct: 0.0114,
  totalGain: 2921.5,
  totalGainPct: 0.1831,
  holdings: [
    { symbol: "ACME", name: "Acme Corp", quantity: 40, price: 152.3, value: 6092.0, dayChange: 84.4 },
    { symbol: "GLBX", name: "Globex Bond Fund", quantity: 25, price: 88.1, value: 2202.5, dayChange: -10.0 },
    { symbol: "INIT", name: "Initech Systems", quantity: 60, price: 41.75, value: 2505.0, dayChange: 33.0 },
    { symbol: "NOVA", name: "Nova Realty Trust", quantity: 120, price: 19.4, value: 2328.0, dayChange: -18.0 },
    { symbol: "PEAK", name: "Peak Outdoors", quantity: 15, price: 210.0, value: 3150.0, dayChange: 78.0 },
    { symbol: "ZENX", name: "Zenith Foods", quantity: 80, price: 33.05, value: 2644.0, dayChange: 48.0 },
  ] satisfies Holding[],
  allocation: [
    { label: "Stocks", pct: 0.76 },
    { label: "Bonds", pct: 0.12 },
    { label: "Real estate", pct: 0.12 },
  ],
};
