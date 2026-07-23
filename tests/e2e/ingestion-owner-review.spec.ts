import { expect, test } from "@playwright/test";

import { getPrisma } from "../../src/lib/db/client";
import { processNextJob } from "../../src/lib/jobs/job-runner";

test("an owner reviews extracted sample evidence on desktop and mobile", async ({
  page,
}, testInfo) => {
  const suffix = `${testInfo.project.name.replace(/[^a-z]/g, "")}-${Date.now()}`;
  const domain = `extract-${suffix}.test`;
  const companyName = `Extract Industrial ${suffix}`;

  await page.goto("/login");
  await page.getByLabel("Work email").fill(`owner@${domain}`);
  await page.getByRole("button", { name: "Send secure sign-in link" }).click();
  await page
    .getByRole("link", { name: "Open development sign-in link" })
    .click();

  await page
    .getByLabel("Legal company name")
    .fill(`${companyName} Private Limited`);
  await page.getByLabel("Display name").fill(companyName);
  await page.getByLabel("Website domain").fill(domain);
  await page.getByRole("button", { name: "Create company workspace" }).click();

  await page.getByLabel("Label as sample data").check();
  await page.getByLabel("Demonstration document").setInputFiles({
    name: "sample-company.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(
      "Extract Industrial builds factory systems. Capabilities: fabrication, prototyping. Products: pump, valve.",
    ),
  });
  await page.getByRole("button", { name: "Upload privately" }).click();
  await expect(
    page.getByText("Document queued for private scanning."),
  ).toBeVisible();
  await expect(page.getByText("SAMPLE DATA", { exact: true })).toBeVisible();

  const prisma = getPrisma();
  for (let index = 0; index < 30; index += 1) {
    const source = await prisma.evidenceDocument.findFirst({
      where: { business: { displayName: companyName } },
      select: { extractionState: true },
    });
    if (source?.extractionState === "READY") break;
    await processNextJob();
  }
  await page.reload();
  await expect(page.getByText(/72% confidence/).first()).toBeVisible();
  await expect(
    page.getByText(/Extract Industrial builds factory systems/).first(),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Accept into private draft" })
    .first()
    .click();
  await expect(
    page.getByText(
      "Proposal accepted into the private Commercial Profile draft.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("Headline")).toHaveValue(
    "Extract Industrial builds factory systems",
  );
  await expect(page.getByText(/private draft/i).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View public Commercial Profile" }),
  ).toHaveCount(0);
});
