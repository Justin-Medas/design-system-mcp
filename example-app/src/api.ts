// Typed API layer for the example app (specs/10 §3).
//
// Parameter formats, chosen here and used by the handlers in src/mocks/handlers.ts:
// - GET /api/transactions
//   - from, to: ISO dates "YYYY-MM-DD". Both bounds are inclusive. Omitted means unbounded.
//   - q: case-insensitive substring of the description. Omitted or empty means no filter.
//   - sort: "date-desc" (default, newest first) or "date-asc" (oldest first).
//   - page: 1-based integer, default 1.
//   - pageSize: integer, default 20.
//   - Response: { items, total } where total counts the filtered list before paging.
// - Money values are JSON numbers in dollars. Ratios (pct, gain pct) are fractions, e.g. 0.0114.

export interface Account {
  name: string;
  mask: string;
  balance: number;
  available: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
}

export interface Holding {
  symbol: string;
  name: string;
  quantity: number;
  price: number;
  value: number;
  dayChange: number;
}

export interface AllocationSlice {
  label: string;
  pct: number;
}

export interface Portfolio {
  asOf: string;
  totalValue: number;
  dayChange: number;
  dayChangePct: number;
  totalGain: number;
  totalGainPct: number;
  holdings: Holding[];
  allocation: AllocationSlice[];
}

export interface LoginBody {
  email: string;
  password: string;
  remember: boolean;
}

export interface LoginOk {
  ok: true;
  name: string;
}

export interface LoginFailed {
  ok: false;
  message: string;
}

export interface OrderBody {
  symbol: string;
  side: string;
  quantity: number;
  type: string;
  price?: number;
}

export interface Order extends OrderBody {
  id: string;
  status: string;
}

export interface OrderError {
  message: string;
}

export interface TransactionQuery {
  from?: string;
  to?: string;
  q?: string;
  sort?: "date-desc" | "date-asc";
  page?: number;
  pageSize?: number;
}

export interface TransactionPage {
  items: Transaction[];
  total: number;
}

export interface ApiResult<T> {
  status: number;
  data: T;
}

async function getJson<T>(url: string): Promise<ApiResult<T>> {
  const response = await fetch(url);
  return { status: response.status, data: (await response.json()) as T };
}

async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, data: (await response.json()) as T };
}

export function login(body: LoginBody): Promise<ApiResult<LoginOk | LoginFailed>> {
  return postJson<LoginOk | LoginFailed>("/api/login", body);
}

export function getAccounts(): Promise<ApiResult<Account[]>> {
  return getJson<Account[]>("/api/accounts");
}

export function getTransactions(query: TransactionQuery = {}): Promise<ApiResult<TransactionPage>> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return getJson<TransactionPage>(search ? `/api/transactions?${search}` : "/api/transactions");
}

export function getPortfolio(): Promise<ApiResult<Portfolio>> {
  return getJson<Portfolio>("/api/portfolio");
}

export function postOrder(body: OrderBody): Promise<ApiResult<Order | OrderError>> {
  return postJson<Order | OrderError>("/api/orders", body);
}
