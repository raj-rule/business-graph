import { expect, test } from "@playwright/test";

test("Profile Forge composes a media-rich commercial draft", async ({
  page,
}) => {
  await page.goto("/design/m2-5");

  await expect(
    page.getByRole("heading", {
      name: "Give every company its own operating system for trust.",
    }),
  ).toBeVisible();
  await expect(
    page.getByAltText("Solar manufacturing and solar farm at dusk"),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Commercial Profile sections" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Build & customize" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Compose a complete profile, then direct it.",
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Generate complete draft" }).click();
  await expect(
    page.getByText(/Complete draft composed from connected sources/),
  ).toBeVisible();

  await page.getByRole("button", { name: "Sunrise" }).click();
  await expect(page.locator("[data-profile-root]")).toHaveAttribute(
    "data-direction",
    "SUNRISE",
  );
  await page.getByLabel("Profile density").selectOption("EXPANSIVE");
  await expect(page.locator("[data-profile-root]")).toHaveAttribute(
    "data-density",
    "EXPANSIVE",
  );

  await page.getByLabel("Source evidence").uncheck();
  await expect(page.locator("#evidence")).toHaveCount(0);
  await page.getByRole("button", { name: "Phone" }).click();
  await expect(page.getByRole("button", { name: "Phone" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("[data-device='phone']")).toBeVisible();
});

test("Profile Forge has no horizontal overflow on a phone", async ({
  page,
}, testInfo) => {
  test.skip(!testInfo.project.name.includes("mobile"), "mobile project only");
  await page.goto("/design/m2-5");

  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    profileClient:
      document.querySelector("[data-profile-root]")?.clientWidth ?? 0,
    profileScroll:
      document.querySelector("[data-profile-root]")?.scrollWidth ?? 0,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
  expect(widths.profileScroll).toBeLessThanOrEqual(widths.profileClient);

  await page.getByRole("button", { name: "Build & customize" }).click();
  await page.getByLabel("Narrative order").selectOption("PROOF_FIRST");
  await expect(page.locator("[data-profile-root]")).toHaveAttribute(
    "data-narrative",
    "PROOF_FIRST",
  );
});
