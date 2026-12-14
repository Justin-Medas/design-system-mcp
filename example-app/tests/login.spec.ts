import { expect, test } from "@playwright/test";

const BASE = "http://localhost:4173";

test("FR-050-1 login fields and controls", async ({ page }) => {
  await page.goto(`${BASE}/#/login`);
  await expect(page.getByTestId("screen-ready")).toBeVisible();

  const headings = page.getByRole("heading", { level: 1 });
  await expect(headings).toHaveCount(1);
  await expect(headings).toHaveText("Sign in");

  const email = page.getByLabel("Email", { exact: true });
  await expect(email).toHaveAttribute("type", "email");
  await expect(email).toHaveAttribute("autocomplete", "email");

  const password = page.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveAttribute("autocomplete", "current-password");

  await expect(page.getByRole("checkbox", { name: "Remember me" })).toBeVisible();
  const button = page.getByRole("button", { name: "Sign in" });
  await expect(button).toBeVisible();
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();

  const emailBox = await email.boundingBox();
  const buttonBox = await button.boundingBox();
  expect(buttonBox?.width).toBe(emailBox?.width);
});

test("FR-050-2 wrong password shows the focused error alert", async ({ page }) => {
  await page.goto(`${BASE}/#/login`);
  await page.getByLabel("Email", { exact: true }).fill("alex@example.com");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("wrong");
  await password.press("Enter");

  const alert = page.getByRole("alert");
  await expect(alert).toHaveText("Email or password is incorrect.");
  await expect(alert).toBeFocused();
});

test("FR-050-3 successful sign-in navigates to the dashboard", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${BASE}/#/login`);
  await page.getByLabel("Email", { exact: true }).fill("alex@example.com");
  await page.getByLabel("Password", { exact: true }).fill("secret");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(`${BASE}/#/dashboard`);
  expect(errors).toEqual([]);
});
