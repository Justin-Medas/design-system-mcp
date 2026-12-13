// MSW handlers for the mock API (specs/10 §3). Paths use a "*" prefix so they match
// in the browser (relative to the page origin) and in Node tests (absolute URLs).
import { http, HttpResponse } from "msw";
import type { LoginBody, OrderBody, TransactionPage, TransactionQuery } from "../api";
import { accounts, portfolio, transactions } from "./data";

const DEFAULT_PAGE_SIZE = 20;

function queryTransactions(params: URLSearchParams): TransactionPage {
  const query: TransactionQuery = {
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
    q: params.get("q") ?? undefined,
    sort: params.get("sort") === "date-asc" ? "date-asc" : "date-desc",
    page: Number(params.get("page") ?? "1"),
    pageSize: Number(params.get("pageSize") ?? String(DEFAULT_PAGE_SIZE)),
  };
  const needle = (query.q ?? "").toLowerCase();
  const filtered = transactions.filter(
    (t) =>
      (!query.from || t.date >= query.from) &&
      (!query.to || t.date <= query.to) &&
      t.description.toLowerCase().includes(needle),
  );
  const direction = query.sort === "date-asc" ? 1 : -1;
  const sorted = [...filtered].sort((a, b) =>
    a.date === b.date ? a.id.localeCompare(b.id) : a.date < b.date ? -direction : direction,
  );
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.max(1, query.pageSize ?? DEFAULT_PAGE_SIZE);
  const start = (page - 1) * pageSize;
  return { items: sorted.slice(start, start + pageSize), total: filtered.length };
}

export const handlers = [
  http.post("*/api/login", async ({ request }) => {
    const body = (await request.json()) as LoginBody;
    if (body.password === "wrong") {
      return HttpResponse.json(
        { ok: false, message: "Email or password is incorrect." },
        { status: 401 },
      );
    }
    return HttpResponse.json({ ok: true, name: "Alex Morgan" }, { status: 200 });
  }),

  http.get("*/api/accounts", () => HttpResponse.json(accounts, { status: 200 })),

  http.get("*/api/transactions", ({ request }) => {
    const params = new URL(request.url).searchParams;
    return HttpResponse.json(queryTransactions(params), { status: 200 });
  }),

  http.get("*/api/portfolio", () => HttpResponse.json(portfolio, { status: 200 })),

  http.post("*/api/orders", async ({ request }) => {
    const body = (await request.json()) as OrderBody;
    if (body.quantity < 1) {
      return HttpResponse.json({ message: "Quantity must be at least 1." }, { status: 400 });
    }
    if ((body.type === "Limit" || body.type === "Stop") && body.price === undefined) {
      return HttpResponse.json(
        { message: "Limit and Stop orders need a price." },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      { id: "ORD-1001", status: "accepted", ...body },
      { status: 201 },
    );
  }),
];
