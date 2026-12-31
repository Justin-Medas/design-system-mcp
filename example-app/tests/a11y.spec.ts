import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const BASE = "http://localhost:4173";

// The five light screens (specs/10 §5).
const SCREENS = [
  { name: "login", path: "/#/login" },
  { name: "accounts", path: "/#/accounts" },
  { name: "trade", path: "/#/trade" },
  { name: "transactions", path: "/#/transactions" },
  { name: "dashboard", path: "/#/dashboard" },
] as const;

// Collects console errors and uncaught page errors for the whole test (specs/10 §5).
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

for (const screen of SCREENS) {
  test(`AC-APP-4 ${screen.name} has no serious or critical axe violations`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`${BASE}${screen.path}`);
    await expect(page.getByTestId("screen-ready")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations
      .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
      .map((violation) => `${violation.id} (${violation.impact})`);
    expect(blocking).toEqual([]);
    expect(errors).toEqual([]);
  });
}
