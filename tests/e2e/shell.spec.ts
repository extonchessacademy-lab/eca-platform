import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const NAV = ["Home", "Plans & Enrollment", "Quest Map", "Lessons", "AI Game Coach", "Parent & Coach"];

test("app shell shows the prototype navigation and marks the current page", async ({ page }) => {
  await page.goto("/plans");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const name of NAV) await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Plans & Enrollment" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Reviews" })).toHaveCount(0); // admins only
});

test("theme toggle switches to light and is remembered", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch light or dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const path of ["/analyzer", "/progress"]) {
  test(`${path} shows a coming-soon page inside the shell`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByText("Coming soon", { exact: true })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => v.id))).toEqual([]);
  });
}

test("screenshots of the main public screens", async ({ page }, info) => {
  for (const path of ["/", "/plans"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
    await info.attach(`${info.project.name}${path.replace(/\W/g, "-")}`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  }
});

test("registration and review endpoints reject bad input", async ({ request }) => {
  expect((await request.post("/api/register", { data: { parentName: "x" } })).status()).toBe(422);
  const honeypot = await request.post("/api/register", {
    data: { parentName: "Pat Doe", email: "pat@example.com", childName: "Sam", childAge: 10, experience: "New to chess", interest: "Group classes", website: "spam" },
  });
  expect(honeypot.status()).toBe(422);
});
