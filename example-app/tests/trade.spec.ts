import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";

test("FR-052-1 order details fields and conditional price", async ({
  page,
}) => {
  await page.goto(`${BASE}/#/trade`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  await expect(page.getByText("Order details", { exact: true })).toBeVisible();

  const symbol = page.getByRole("textbox", { name: "Symbol" });
  await symbol.fill("acme");
  await expect(symbol).toHaveValue("ACME");

  const side = page.getByRole("group", { name: "Order side" });
  await expect(side.getByRole("button", { name: "Buy" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(side.getByRole("button", { name: "Sell" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  const quantity = page.getByRole("spinbutton", { name: "Quantity" });
  await expect(quantity).toHaveAttribute("inputmode", "numeric");
  await expect(quantity).toHaveAttribute("min", "1");

  const orderType = page.getByRole("combobox", { name: "Order type" });
  await expect(orderType).toHaveText("Market");
  await orderType.click();
  await expect(page.getByRole("option")).toHaveText([
    "Market",
    "Limit",
    "Stop",
  ]);
  await page.getByRole("option", { name: "Market" }).click();

  await expect(page.getByRole("spinbutton")).toHaveCount(1);
  await expect(
    page.getByText("Estimated total: Market price at execution", {
      exact: true,
    }),
  ).toBeVisible();

  await orderType.click();
  await page.getByRole("option", { name: "Limit" }).click();
  const price = page.getByRole("spinbutton", { name: "Limit price (USD)" });
  await expect(price).toBeVisible();
  await expect(page.getByText("$", { exact: true })).toBeVisible();

  await orderType.click();
  await page.getByRole("option", { name: "Stop" }).click();
  await expect(
    page.getByRole("spinbutton", { name: "Stop price (USD)" }),
  ).toBeVisible();
  await expect(
    page.getByRole("spinbutton", { name: "Limit price (USD)" }),
  ).toHaveCount(0);
});

test("FR-052-2 validation, review step and edit", async ({ page }) => {
  await page.goto(`${BASE}/#/trade`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const review = page.getByRole("button", { name: "Review order" });
  await expect(review).toBeDisabled();

  const symbol = page.getByRole("textbox", { name: "Symbol" });
  await symbol.click();
  await symbol.blur();
  await expect(
    page.getByText("Enter a symbol.", { exact: true }),
  ).toBeVisible();
  await expect(symbol).toHaveAttribute("aria-invalid", "true");
  const quantity = page.getByRole("spinbutton", { name: "Quantity" });
  await quantity.fill("10");
  await expect(review).toBeDisabled();

  await symbol.fill("ACME");
  await expect(page.getByText("Enter a symbol.", { exact: true })).toHaveCount(
    0,
  );
  await expect(symbol).toHaveAttribute("aria-invalid", "false");
  await expect(review).toBeEnabled();

  const side = page.getByRole("group", { name: "Order side" });
  await side.getByRole("button", { name: "Sell" }).click();
  await expect(side.getByRole("button", { name: "Sell" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(side.getByRole("button", { name: "Buy" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await side.getByRole("button", { name: "Buy" }).click();
  await expect(side.getByRole("button", { name: "Buy" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(side.getByRole("button", { name: "Sell" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await quantity.fill("0");
  await quantity.blur();
  await expect(
    page.getByText("Quantity must be at least 1.", { exact: true }),
  ).toBeVisible();
  await expect(quantity).toHaveAttribute("aria-invalid", "true");
  await expect(review).toBeDisabled();

  await quantity.fill("10");
  await expect(
    page.getByText("Quantity must be at least 1.", { exact: true }),
  ).toHaveCount(0);
  await expect(quantity).toHaveAttribute("aria-invalid", "false");
  await expect(review).toBeEnabled();

  await page.getByRole("combobox", { name: "Order type" }).click();
  await page.getByRole("option", { name: "Limit" }).click();
  await expect(review).toBeDisabled();
  const price = page.getByRole("spinbutton", { name: "Limit price (USD)" });
  await price.click();
  await price.blur();
  await expect(
    page.getByText("Enter a price greater than 0.", { exact: true }),
  ).toBeVisible();
  await expect(price).toHaveAttribute("aria-invalid", "true");

  await price.fill("25.5");
  await expect(review).toBeEnabled();

  await review.click();
  await expect(page.getByText("Symbol: ACME", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Order side: Buy", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Quantity: 10", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Order type: Limit", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Price: $25.50", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Estimated total: $255.00", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("textbox", { name: "Symbol" })).toHaveValue(
    "ACME",
  );
  await expect(quantity).toHaveValue("10");
  await expect(page.getByRole("combobox", { name: "Order type" })).toHaveText(
    "Limit",
  );
  await expect(price).toHaveValue("25.5");
});

test("FR-052-3 placing the order shows the focused success alert", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${BASE}/#/trade`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  await page.getByRole("textbox", { name: "Symbol" }).fill("ACME");
  await page.getByRole("spinbutton", { name: "Quantity" }).fill("10");
  await page.getByRole("button", { name: "Review order" }).click();
  const marketRequest = page.waitForRequest(
    (request) =>
      request.url().includes("/api/orders") && request.method() === "POST",
  );
  await page.getByRole("button", { name: "Place order" }).click();
  expect((await marketRequest).postDataJSON()).toEqual({
    symbol: "ACME",
    side: "Buy",
    quantity: 10,
    type: "Market",
  });

  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("Order ORD-1001 placed.");
  await expect(alert).toBeFocused();
  expect(errors).toEqual([]);
});

test("FR-052-3 limit order body includes the price as a number", async ({
  page,
}) => {
  await page.goto(`${BASE}/#/trade`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  await page.getByRole("textbox", { name: "Symbol" }).fill("ACME");
  await page.getByRole("spinbutton", { name: "Quantity" }).fill("10");
  await page.getByRole("combobox", { name: "Order type" }).click();
  await page.getByRole("option", { name: "Limit" }).click();
  await page
    .getByRole("spinbutton", { name: "Limit price (USD)" })
    .fill("25.5");
  await page.getByRole("button", { name: "Review order" }).click();
  const limitRequest = page.waitForRequest(
    (request) =>
      request.url().includes("/api/orders") && request.method() === "POST",
  );
  await page.getByRole("button", { name: "Place order" }).click();
  expect((await limitRequest).postDataJSON()).toEqual({
    symbol: "ACME",
    side: "Buy",
    quantity: 10,
    type: "Limit",
    price: 25.5,
  });
  await expect(page.getByRole("alert")).toHaveText("Order ORD-1001 placed.");
});
