import { expect, test } from "@playwright/test";
import { setupServer } from "msw/node";
import { handlers } from "../src/mocks/handlers";
import { transactions } from "../src/mocks/data";

// Runs the MSW handlers in Node. No browser is launched, because these tests use no page fixture.
const server = setupServer(...handlers);
const BASE = "http://localhost";

test.beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
test.afterAll(() => server.close());

async function call(path: string, init?: RequestInit): Promise<{ status: number; body: unknown }> {
  const response = await fetch(`${BASE}${path}`, init);
  return { status: response.status, body: await response.json() };
}

function postJson(path: string, body: unknown): Promise<{ status: number; body: unknown }> {
  return call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("AC-APP-6 POST /api/login returns 200 with the name", async () => {
  const result = await postJson("/api/login", { email: "alex@example.com", password: "secret", remember: false });
  expect(result).toEqual({ status: 200, body: { ok: true, name: "Alex Morgan" } });
});

test("AC-APP-6 POST /api/login returns 401 for the password wrong", async () => {
  const result = await postJson("/api/login", { email: "alex@example.com", password: "wrong", remember: true });
  expect(result).toEqual({
    status: 401,
    body: { ok: false, message: "Email or password is incorrect." },
  });
});

test("AC-APP-6 GET /api/accounts returns the two accounts", async () => {
  const result = await call("/api/accounts");
  expect(result).toEqual({
    status: 200,
    body: [
      { name: "Everyday Checking", mask: "•••• 1234", balance: 4218.55, available: 4018.55 },
      { name: "High-Yield Savings", mask: "•••• 5678", balance: 12840, available: 12840 },
    ],
  });
});

test("AC-APP-6 GET /api/portfolio returns the portfolio", async () => {
  const { status, body } = await call("/api/portfolio");
  const portfolio = body as {
    asOf: string;
    totalValue: number;
    holdings: { symbol: string; value: number }[];
    allocation: { label: string; pct: number }[];
  };
  expect(status).toBe(200);
  expect(portfolio.asOf).toBe("2026-11-30");
  expect(portfolio.totalValue).toBe(18921.5);
  expect(portfolio.holdings.map((h) => h.symbol)).toEqual(["ACME", "GLBX", "INIT", "NOVA", "PEAK", "ZENX"]);
  expect(portfolio.holdings.reduce((sum, h) => sum + h.value, 0)).toBeCloseTo(18921.5, 6);
  expect(portfolio.allocation.reduce((sum, a) => sum + a.pct, 0)).toBeCloseTo(1, 6);
});

test("AC-APP-6 POST /api/orders returns 201 with ORD-1001", async () => {
  const order = { symbol: "ACME", side: "Buy", quantity: 10, type: "Limit", price: 150 };
  const result = await postJson("/api/orders", order);
  expect(result).toEqual({ status: 201, body: { id: "ORD-1001", status: "accepted", ...order } });
});

test("AC-APP-6 POST /api/orders returns 400 for a quantity below 1", async () => {
  const result = await postJson("/api/orders", { symbol: "ACME", side: "Buy", quantity: 0, type: "Market" });
  expect(result).toEqual({ status: 400, body: { message: "Quantity must be at least 1." } });
});

test("AC-APP-6 POST /api/orders returns 400 for a Limit or Stop order without a price", async () => {
  const limit = await postJson("/api/orders", { symbol: "ACME", side: "Buy", quantity: 5, type: "Limit" });
  const stop = await postJson("/api/orders", { symbol: "ACME", side: "Sell", quantity: 5, type: "Stop" });
  const message = { message: "Limit and Stop orders need a price." };
  expect(limit).toEqual({ status: 400, body: message });
  expect(stop).toEqual({ status: 400, body: message });
});

function ids(items: { id: string }[]): string[] {
  return items.map((item) => item.id);
}

test("FR-049-1 transactions filtering, sorting and paging", async () => {
  expect(transactions).toHaveLength(40);
  for (const t of transactions) {
    expect(t.date >= "2026-10-01" && t.date <= "2026-11-30").toBe(true);
  }

  const all = (await call("/api/transactions?pageSize=40")).body as {
    items: { id: string; date: string; description: string }[];
    total: number;
  };
  expect(all.total).toBe(40);
  expect(all.items).toHaveLength(40);
  // Default sort is newest first.
  expect(all.items[0]?.date).toBe("2026-11-30");
  const dates = all.items.map((t) => t.date);
  expect(dates).toEqual([...dates].sort().reverse());

  // Default page size is 20.
  const defaultPage = (await call("/api/transactions")).body as { items: unknown[]; total: number };
  expect(defaultPage.items).toHaveLength(20);
  expect(defaultPage.total).toBe(40);

  // q filters by description, case-insensitively.
  const coffee = (await call("/api/transactions?q=coffee")).body as {
    items: { description: string }[];
    total: number;
  };
  expect(coffee.total).toBe(5);
  expect(coffee.items.every((t) => t.description === "Coffee House")).toBe(true);

  // from and to are inclusive. 2026-11-01 to 2026-11-30 holds 19 transactions.
  const november = (await call("/api/transactions?from=2026-11-01&to=2026-11-30")).body as {
    items: { date: string }[];
    total: number;
  };
  expect(november.total).toBe(19);
  expect(november.items.every((t) => t.date >= "2026-11-01")).toBe(true);
  const lastDay = (await call("/api/transactions?from=2026-11-30&to=2026-11-30")).body as { total: number };
  expect(lastDay.total).toBe(1);

  // sort=date-asc puts the oldest first.
  const asc = (await call("/api/transactions?sort=date-asc&pageSize=40")).body as {
    items: { date: string }[];
  };
  expect(asc.items[0]?.date).toBe("2026-10-01");
  expect(asc.items.map((t) => t.date)).toEqual([...asc.items.map((t) => t.date)].sort());

  // Paging applies to the filtered, sorted list. Page 2 of size 15 is items 16 to 30.
  const page2 = (await call("/api/transactions?page=2&pageSize=15")).body as {
    items: { id: string }[];
    total: number;
  };
  expect(page2.total).toBe(40);
  expect(ids(page2.items)).toEqual(ids(all.items.slice(15, 30)));
  const page3 = (await call("/api/transactions?page=3&pageSize=15")).body as { items: unknown[] };
  expect(page3.items).toHaveLength(10);

  // Paging the filtered list: page 2 of coffee with size 3 holds the last 2 of 5.
  const coffeePage2 = (await call("/api/transactions?q=coffee&page=2&pageSize=3")).body as {
    items: unknown[];
    total: number;
  };
  expect(coffeePage2.total).toBe(5);
  expect(coffeePage2.items).toHaveLength(2);
});

test("FR-053-4 transactions carry their merchant's category", async () => {
  // specs/10 §3 table (OQ-14): category by merchant description.
  const expected: Record<string, string> = {
    "Coffee House": "Dining",
    "Pizza Place": "Dining",
    "Grocery Market": "Groceries",
    "Metro Transit": "Transport",
    "Electric Co": "Utilities",
    "Book Corner": "Shopping",
    "Hardware Hub": "Shopping",
    "Streaming Plus": "Entertainment",
  };
  const all = (await call("/api/transactions?pageSize=40")).body as {
    items: { description: string; category: string }[];
    total: number;
  };
  expect(all.total).toBe(40);
  expect(all.items).toHaveLength(40);
  for (const t of all.items) {
    expect(t.category).toBe(expected[t.description]);
  }
  expect(new Set(all.items.map((t) => t.category))).toEqual(new Set(Object.values(expected)));
  // The newest transaction is Book Corner, so Shopping.
  expect(all.items[0]).toMatchObject({ description: "Book Corner", category: "Shopping" });
  for (const t of transactions) {
    expect(t.category).toBe(expected[t.description]);
  }
});

test("FR-054-4 holdings day change and allocation by asset class", async () => {
  const { status, body } = await call("/api/portfolio");
  const portfolio = body as {
    dayChange: number;
    holdings: { symbol: string; name: string; dayChange: number }[];
    allocation: { label: string; pct: number }[];
  };
  expect(status).toBe(200);
  const dayChanges = Object.fromEntries(portfolio.holdings.map((h) => [h.symbol, h.dayChange]));
  expect(dayChanges).toEqual({ ACME: 84.4, GLBX: -10, INIT: 33, NOVA: -18, PEAK: 78, ZENX: 48 });
  const names = Object.fromEntries(portfolio.holdings.map((h) => [h.symbol, h.name]));
  expect(names.GLBX).toBe("Globex Bond Fund");
  expect(names.NOVA).toBe("Nova Realty Trust");
  const sum = portfolio.holdings.reduce((total, h) => total + h.dayChange, 0);
  expect(sum).toBeCloseTo(portfolio.dayChange, 6);
  expect(portfolio.dayChange).toBe(215.4);
  expect(portfolio.allocation).toEqual([
    { label: "Stocks", pct: 0.76 },
    { label: "Bonds", pct: 0.12 },
    { label: "Real estate", pct: 0.12 },
  ]);
});
