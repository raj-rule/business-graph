import { expect, test } from "@playwright/test";

test("home explains the Passport-first product", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /business identity that keeps working after the exhibition ends/i,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(/Passport-first product architecture/i),
  ).toBeVisible();
});
