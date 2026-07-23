import { expect, test } from "@playwright/test";

test("Profile Forge customizer exposes high-freedom visual and content controls", async ({
  page,
}) => {
  await page.goto("/design/m2-5/customizer");

  await expect(
    page.getByRole("heading", {
      name: "Compose a complete profile, then direct it.",
    }),
  ).toBeVisible();

  await page.getByLabel("Company name").fill("Waaree Energy Systems");
  await expect(
    page.getByRole("heading", { name: "Waaree Energy Systems" }),
  ).toBeVisible();

  await page.getByLabel("Signal color").fill("#ff8a3d");
  await page.getByLabel("Media language").selectOption("TECHNICAL");
  await expect(page.locator("[data-profile-root]")).toHaveAttribute(
    "data-media",
    "TECHNICAL",
  );

  await page.getByRole("checkbox", { name: /^System map/ }).uncheck();
  await expect(page.locator("#system")).toHaveCount(0);
  await page
    .getByRole("checkbox", { name: /^Application portfolio/ })
    .uncheck();
  await expect(page.locator("#portfolio")).toHaveCount(0);
});

test("Profile Forge preview route remains a private draft projection", async ({
  page,
}) => {
  await page.goto("/design/m2-5/customizer?mode=preview");
  await expect(
    page.getByText("Private draft preview", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Generate complete draft" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Publish Commercial Profile" }),
  ).toHaveCount(0);
});

test("Profile Forge keeps the existing private presentation save boundary", async ({
  page,
}) => {
  let savedTheme: Record<string, unknown> | undefined;
  await page.route(
    "**/api/businesses/demo-business/passport/theme",
    async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "{}",
        });
        return;
      }
      savedTheme = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ saved: true }),
      });
    },
  );

  await page.goto("/design/m2-5/customizer?businessId=demo-business");
  await page.getByRole("button", { name: "Sunrise" }).click();
  await page.getByRole("button", { name: "Save visual draft" }).click();
  await expect(
    page.getByText(
      "Visual direction saved to the private Commercial Profile draft.",
    ),
  ).toBeVisible();
  expect(savedTheme?.heroLayout).toBe("EDITORIAL_SPLIT");
  expect(savedTheme?.paletteSource).toBe("MANUAL");
});
