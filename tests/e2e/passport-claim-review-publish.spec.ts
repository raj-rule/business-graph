import { expect, test } from "@playwright/test";

test("a verified corporate owner creates, approves and publishes a Passport", async ({
  page,
}, testInfo) => {
  const suffix = `${testInfo.project.name.replace(/[^a-z]/g, "")}-${Date.now()}`;
  const domain = `e2e-${suffix}.test`;
  const companyName = `E2E Industrial ${suffix}`;

  await page.goto("/login");
  await page.getByLabel("Work email").fill(`owner@${domain}`);
  await page.getByRole("button", { name: "Send secure sign-in link" }).click();
  await page
    .getByRole("link", { name: "Open development sign-in link" })
    .click();
  await expect(page).toHaveURL(/\/app$/);

  await page
    .getByLabel("Legal company name")
    .fill(`${companyName} Private Limited`);
  await page.getByLabel("Display name").fill(companyName);
  await page.getByLabel("Website domain").fill(domain);
  await page.getByLabel("Business type").fill("Manufacturer");
  await page.getByLabel("Industry").fill("Industrial automation");
  await page.getByLabel("City").fill("New Delhi");
  await page.getByLabel("State").fill("Delhi");
  await page.getByRole("button", { name: "Create company workspace" }).click();
  await expect(page).toHaveURL(/\/app\/businesses\/.+\/passport/);

  await page.getByRole("button", { name: "Start Passport" }).click();
  await expect(
    page.getByRole("heading", { name: /Overview · revision 1/ }),
  ).toBeVisible();
  await page
    .getByLabel("Headline")
    .fill("Automation systems built for demanding factories");
  await page
    .getByLabel("Summary")
    .fill(
      "We design and manufacture industrial automation systems for Indian production facilities.",
    );
  await page.getByLabel("Website URL").fill(`https://${domain}`);
  await page.getByLabel("Visibility").first().selectOption("PUBLIC");

  const capabilities = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Capabilities" }),
  });
  await capabilities.getByRole("button", { name: "Add" }).click();
  await capabilities
    .getByLabel("Capability")
    .fill("Factory automation integration");
  await capabilities
    .getByLabel("Description")
    .fill("PLC, controls and production-line integration");
  await capabilities.getByLabel("Visibility").selectOption("PUBLIC");

  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(
    page.getByRole("button", { name: "Approve revision" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Approve revision" }).click();
  await expect(
    page.getByRole("button", { name: "Publish Passport" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Publish Passport" }).click();
  await expect(
    page.getByRole("link", { name: "View public Passport" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View public Passport" }).click();
  await expect(page.getByRole("heading", { name: companyName })).toBeVisible();
  await expect(page.getByText("Factory automation integration")).toBeVisible();
  await expect(page.getByAltText(`QR code for ${companyName}`)).toBeVisible();
});
