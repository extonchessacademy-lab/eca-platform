import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("plans page lists library plans and terms with policies", async ({ page }) => {
  await page.goto("/plans");
  await expect(page.getByRole("heading", { level: 1, name: "Plans & Enrollment" })).toBeVisible();
  for (const name of ["Monthly", "Half-Yearly", "Annual"]) {
    await expect(page.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("No refunds for digital products", { exact: false }).first()).toBeVisible();

  await page.getByRole("button", { name: /Live coaching term/ }).click();
  for (const name of ["Group term (8 classes)", "1-on-1 term (8 classes)"]) {
    await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
  }
  await expect(page.getByText("No make-up classes", { exact: false }).first()).toBeVisible();
});

test("checkout cannot start without accepting both policy boxes", async ({ page }) => {
  await page.goto("/plans");
  await page.getByRole("radio", { name: /^Monthly/ }).check({ force: true });
  await page.getByRole("button", { name: /Continue to secure checkout/ }).click();
  await expect(page).toHaveURL(/\/plans/);
  const boxes = page.getByRole("checkbox");
  await expect(boxes).toHaveCount(2);
  expect(await boxes.first().evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(false);
  await boxes.first().check();
  expect(await boxes.nth(1).evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(false);
});

test("plans page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/plans");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});
