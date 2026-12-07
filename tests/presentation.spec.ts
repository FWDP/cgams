import { expect, test } from "@playwright/test";
import { officers, roles, stages } from "../app/model";

test("full presentation follows the functional workflows and keeps targets visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 980 });
  await page.goto("/");
  const toolbar = page.getByRole("region", { name: "Presentation toolbar" });
  const next = toolbar.getByRole("button", { name: "Next", exact: true });
  async function target(title: string) {
    await expect(toolbar.getByText(title, { exact: true })).toBeVisible();
    const element = page.locator(".presentation-target");
    await expect(element).toBeVisible();
    await expect(element).toBeInViewport({ ratio: 0.05 });
  }
  await page.getByRole("link", { name: "Start Full Presentation" }).click();
  await target("National dashboard");
  await toolbar.getByText("About this step").click();
  await expect(toolbar.getByText(/5,000 fictional members/)).toBeVisible();
  await toolbar.getByText("About this step").click();
  await next.click();
  await target("Districts and subordinate units");
  await expect(page.getByLabel("Browse district")).toHaveValue("1");
  await next.click();
  await target("Import and validate a district roster");
  await expect(page.getByLabel("Simulated persona")).toHaveValue("1");
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "Load Sample Roster" }).click();
  await page.getByRole("button", { name: "Preview mapped rows" }).click();
  await expect(
    page.getByText("Potential duplicate", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Submit roster", exact: true })
    .click();
  await target("Resolve the match and consolidate");
  await expect(page.getByLabel("Simulated persona")).toHaveValue("0");
  await page.reload();
  await target("Resolve the match and consolidate");
  await page.getByLabel("Resolution row 2").selectOption("skip");
  await page.getByRole("button", { name: "Accept and consolidate" }).click();
  await target("Updated national roster");
  await expect(
    page.getByRole("button", { name: /Isela Vistavera/ }),
  ).toBeVisible();
  await next.click();
  await target("Updated dashboard totals");
  await next.click();
  await target("Create a membership invitation");
  await page
    .getByRole("button", { name: "Create Membership Invitation" })
    .click();
  await target("Complete the fictional application");
  await page.setViewportSize({ width: 390, height: 844 });
  const fill = page.getByRole("button", { name: "Fill Sample Data" });
  await expect(fill).toBeInViewport();
  await fill.click({ trial: true });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390);
  await fill.click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await page.setViewportSize({ width: 1440, height: 980 });
  for (const [i, role] of officers.entries()) {
    await target(stages[i + 2]);
    await expect(page.getByLabel("Simulated persona")).toHaveValue(
      String(role),
    );
    await expect(
      page.getByText(roles[role], { exact: true }).last(),
    ).toBeVisible();
    if (i === 8)
      await page
        .getByRole("button", { name: "Use Sample Order Reference" })
        .click();
    await page
      .getByRole("button", { name: stages[i + 2], exact: true })
      .click();
  }
  await target("Activated membership record");
  await expect(
    page.getByRole("button", { name: "Liora Ceravela" }),
  ).toBeVisible();
  await next.click();
  await target("Sample member and digital preview");
  await expect(
    page.getByText("DEMO ONLY — NOT AN OFFICIAL CREDENTIAL"),
  ).toBeVisible();
  await next.click();
  await target("Training and member services");
  await expect(page.getByText(/District 01 safety orientation/)).toBeVisible();
  for (const title of [
    "Fictional team and administrative roster",
    "Associated assets",
    "District inventory",
    "Record a sample purchase",
  ]) {
    await next.click();
    await target(title);
  }
  await page.getByRole("button", { name: "Save record" }).click();
  await target("Verify updated stock");
  await expect(page.getByRole("row", { name: /Demo stock 1/ })).toContainText(
    "26",
  );
  for (const title of [
    "Table of Organization",
    "Manually recorded election result",
    "Simulated General Order and appointment",
  ]) {
    await next.click();
    await target(title);
  }
  await expect(
    page
      .locator(".presentation-target")
      .getByText("SIMULATED RECORD — NOT AN OFFICIAL ORDER"),
  ).toBeVisible();
  await toolbar.getByRole("button", { name: "Finish presentation" }).click();
  await expect(page.getByText("CGAMS presentation complete.")).toBeVisible();
});

test("quick mode supports skip, previous, jump, restart, exit and confirmed reset", async ({
  page,
}) => {
  await page.goto("/");
  const toolbar = page.getByRole("region", { name: "Presentation toolbar" });
  await page.getByRole("link", { name: /Quick Presentation/ }).click();
  await expect(toolbar.getByText("Step 1 of 7")).toBeVisible();
  await toolbar.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    toolbar.getByRole("button", { name: "Next", exact: true }),
  ).toBeDisabled();
  await toolbar.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(toolbar.getByText("Step 3 of 7")).toBeVisible();
  await toolbar.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(toolbar.getByText("Step 2 of 7")).toBeVisible();
  await toolbar.getByLabel("Jump to scenario").selectOption("3");
  await expect(
    page.getByRole("heading", { name: "My membership" }),
  ).toBeVisible();
  await toolbar.getByRole("button", { name: "Restart scenario" }).click();
  await expect(toolbar.getByText("Step 6 of 7")).toBeVisible();
  await toolbar.getByRole("button", { name: "Exit presentation" }).click();
  await expect(toolbar).toHaveCount(0);
  await page.goto("/admin?role=2&tab=Invitations");
  await page.getByRole("button", { name: "Create invitation" }).click();
  const invitations = page.getByRole("link", { name: "Open applicant view" });
  await expect(invitations).toHaveCount(3);
  await page.goto("/");
  const reset = page.getByRole("button", { name: "Reset demo data" });
  page.once("dialog", (dialog) => dialog.dismiss());
  await reset.click();
  await expect(page.getByText("Demo dataset restored.")).toHaveCount(0);
  await page.goto("/admin?role=2&tab=Invitations");
  await expect(invitations).toHaveCount(3);
  await page.goto("/");
  page.once("dialog", (dialog) => dialog.accept());
  await reset.click();
  await expect(page.getByRole("status")).toHaveText("Demo dataset restored.");
  await page.goto("/admin?role=2&tab=Invitations");
  await expect(invitations).toHaveCount(2);
});
