import { expect, test } from "@playwright/test";
import { officers, stages } from "../app/model";
test("invitation, mobile application, approval, roster and reset", async ({
  page,
}) => {
  await page.goto("/admin?role=2&tab=Invitations");
  await page.getByRole("button", { name: "Create invitation" }).click();
  await page.getByRole("link", { name: "Open applicant view" }).first().click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Fictional full name").fill("Ari Testavera");
  await page.getByLabel("Email").fill("playwright@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByText("Application status")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Application status")).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/admin?role=2&tab=Applications");
  await page.getByRole("button", { name: /Ari Testavera/ }).click();
  for (const [index, role] of officers.entries()) {
    await page.getByLabel("Simulated persona").selectOption(String(role));
    if (index === 8)
      await page
        .getByLabel("Simulated order reference")
        .fill("DEMO-ORDER-2026");
    await page
      .getByRole("button", { name: stages[index + 2], exact: true })
      .click();
  }
  await page.getByRole("button", { name: "Roster", exact: true }).click();
  await page.getByLabel("Search members").fill("Ari Testavera");
  await page.getByRole("button", { name: "Ari Testavera" }).click();
  await expect(
    page.getByText("DEMO ONLY — NOT AN OFFICIAL CREDENTIAL"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Help & tutorials" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(page.getByRole("status")).toContainText("restored");
});
test("imports and consolidates a synthetic Excel roster", async ({ page }) => {
  await page.goto("/admin?role=1&tab=Consolidation");
  await page
    .getByLabel("Choose roster file")
    .setInputFiles("public/sample-roster.xlsx");
  await page.getByRole("button", { name: "Preview mapped rows" }).click();
  await page.getByRole("button", { name: "Submit roster" }).click();
  await expect(page.getByRole("status")).toContainText("submitted");
  await page.getByLabel("Simulated persona").selectOption("0");
  await page
    .getByRole("button", { name: /DEMO-RST-/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Accept and consolidate" }).click();
  await expect(page.getByRole("status")).toContainText("consolidated");
  await page.getByRole("button", { name: "Roster", exact: true }).click();
  await page.getByLabel("Search members").fill("sample-roster@example.com");
  await expect(
    page.getByRole("button", { name: "Elina Vistaluz" }),
  ).toBeVisible();
});
test("records stock movements and blocks negative inventory", async ({
  page,
}) => {
  await page.goto("/admin?role=8&tab=Purchases");
  async function movement(title: string, quantity: string) {
    await page.getByRole("button", { name: "Add record" }).click();
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Stock item").selectOption({
      label:
        quantity === "5"
          ? "Demo stock 1 (24 available)"
          : "Demo stock 1 (29 available)",
    });
    await page.getByLabel("Quantity").fill(quantity);
    await page.getByLabel("Details").fill("Fictional stock movement");
    await page.getByRole("button", { name: "Save record" }).click();
  }
  await movement("Sample purchase", "5");
  await expect(page.getByRole("status")).toContainText("saved");
  await page.getByRole("button", { name: "Issuances", exact: true }).click();
  await movement("Oversized issuance", "30");
  await expect(
    page.getByText("Insufficient stock.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Quantity").fill("4");
  await page.getByRole("button", { name: "Save record" }).click();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();
  await expect(page.getByRole("row", { name: /Demo stock 1/ })).toContainText(
    "25",
  );
});
test("guides navigate between admin views and can be exited", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Organizational management" }).click();
  await page.getByRole("link", { name: "Open workflow" }).click();
  await expect(
    page.getByRole("heading", { name: "Organizational hierarchy" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("link", { name: "Open workflow" }).click();
  await expect(
    page.getByRole("heading", { name: "Table of Organization" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Exit guide" }).click();
  await expect(page.getByRole("button", { name: "Exit guide" })).toHaveCount(0);
});
test("records an endorsed election order and an effective appointment", async ({
  page,
}) => {
  await page.goto("/admin?tab=Elections");
  await page.getByRole("button", { name: "Add record" }).click();
  await page
    .getByLabel("Election and fictional result")
    .fill("District director result");
  await page.getByLabel("Permanent member ID").fill("DEMO-MEMBER-000001");
  await page
    .getByLabel("Details")
    .fill("Fictional manual result for the district director position");
  await page.getByRole("button", { name: "Save record" }).click();
  const election = page.getByRole("row", { name: /District director result/ });
  await election.getByRole("button", { name: "Endorse result" }).click();
  await election
    .getByRole("button", { name: "Record simulated order" })
    .click();
  await expect(election).toContainText("Order recorded");
  await page.getByRole("button", { name: "Leadership assignments" }).click();
  await page.getByRole("button", { name: "Add record" }).click();
  await page.getByLabel("Title").fill("District director");
  await page.getByLabel("Permanent member ID").fill("DEMO-MEMBER-000001");
  await page
    .getByLabel("Recorded appointment order")
    .selectOption({ index: 1 });
  await page
    .getByLabel("Appointment reference and position")
    .fill("Fictional district director appointment");
  await page.getByRole("button", { name: "Save record" }).click();
  await expect(
    page.getByRole("row", { name: /Fictional district director appointment/ }),
  ).toContainText("Incumbent");
});
