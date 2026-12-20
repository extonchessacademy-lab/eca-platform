import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home page renders the hero and primary CTA", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("chess journey");
  await expect(page.getByRole("link", { name: "Register for a term" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "What parents say" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Registration" })).toBeVisible();
});

test("home page has no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("home page has no serious accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
});

test("protected areas are not open without sign-in", async ({ request }) => {
  const res = await request.get("/admin", { maxRedirects: 0 });
  expect([302, 307, 401, 403, 404, 503]).toContain(res.status());
});

test("quest map and lessons need sign-in", async ({ request }) => {
  for (const path of ["/learn", "/learn/beginner/pawn", "/learn/lesson/demo"]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect([302, 307, 401, 403, 404, 503], path).toContain(res.status());
  }
});
