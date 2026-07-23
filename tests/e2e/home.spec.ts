import { expect, test } from "@playwright/test";

test("home explains the Commercial Profile-first product", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /one company profile.*working everywhere/i,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(/Commercial infrastructure for Indian business/i),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /create or claim your profile/i }).first(),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.getByRole("heading", { name: /commercial decision interface/i }),
  ).toBeVisible();

  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
});
