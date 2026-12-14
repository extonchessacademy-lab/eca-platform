import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("plans page lists library plans and terms with policies", async ({ page }) => {
  await page.goto("/plans");
  await expect(page.getByRole("heading", { level: 1, name: "Plans" })).toBeVisible();
  for (const name of ["Monthly", "Half-Yearly", "Annual", "Group term (8 classes)", "1-on-1 term (8 classes)"]) {
    await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
  }
  await expect(page.getByText("No make-up classes", { exact: false }).first()).toBeVisible();
  await expect(page.getByText("No refunds for digital products", { exact: false }).first()).toBeVisible();
});

test("checkout cannot start without accepting the policy", async ({ page }) => {
  await page.goto("/plans");
  const card = page.locator("form").filter({ has: page.getByRole("heading", { name: "Monthly" }) });
  await card.getByRole("button", { name: "Subscribe" }).click();
  await expect(page).toHaveURL(/\/plans/);
  const valid = await card.getByRole("checkbox").evaluate((el: HTMLInputElement) => el.checkValidity());
  expect(valid).toBe(false);
});

test("plans page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/plans");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});
