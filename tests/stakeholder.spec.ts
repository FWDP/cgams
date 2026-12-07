import { expect, test } from "@playwright/test";
test("V2 stakeholder journey links roster, scoped activity verification, rewards, funding and roadmap", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-07T09:00:00+08:00"));
  await page.goto("/");
  const faults: string[] = [];
  page.on("pageerror", (error) => faults.push(error.message));
  await page.getByRole("link", { name: "Start V2 Stakeholder Demo" }).click();
  const toolbar = page.getByRole("region", { name: "Presentation toolbar" });
  const next = toolbar.getByRole("button", { name: "Next", exact: true });
  await expect(
    page.getByRole("heading", { name: "National overview" }),
  ).toBeVisible();
  await next.click();
  const district = page.getByLabel("Filter district");
  await expect(district.locator("option")).toHaveCount(18);
  await district.selectOption("16");
  await expect(page.getByRole("table")).toContainText(
    "Bangsamoro Autonomous Region in Muslim Mindanao",
  );
  await next.click();
  await expect(page.getByLabel("Simulated persona")).toHaveValue("1");
  await expect(page.getByText("PCG CGDNCR-CL · PCGA CGADNCR-CL")).toBeVisible();
  await next.click();
  await expect(page.getByLabel("Simulated persona")).toHaveValue("2");
  await next.click();
  await page.getByRole("button", { name: "Load Sample Roster" }).click();
  await page.getByRole("button", { name: "Preview mapped rows" }).click();
  await page
    .getByRole("button", { name: "Submit roster", exact: true })
    .click();
  await page.getByLabel("Resolution row 2").selectOption("skip");
  await page.getByRole("button", { name: "Accept and consolidate" }).click();
  await expect(
    page.getByRole("button", { name: /Isela Vistavera/ }),
  ).toBeVisible();
  await next.click();
  await expect(
    page.getByText("DEMO ONLY — NOT AN OFFICIAL CREDENTIAL"),
  ).toBeVisible();
  await next.click();
  await expect(
    page.getByRole("heading", { name: "Identification requests" }),
  ).toBeVisible();
  await next.click();
  await page.setViewportSize({ width: 375, height: 812 });
  const registration = page.locator("[data-present='register-activity']");
  await expect(registration).toBeInViewport();
  await registration.click({ trial: true });
  await registration.click();
  await page.setViewportSize({ width: 1440, height: 980 });
  await expect(page.getByLabel("Simulated persona")).toHaveValue("0");
  await page.getByRole("button", { name: "Confirm attendance" }).click();
  await expect(page.getByText("140 points", { exact: true })).toBeVisible();
  const voucher = page.locator("[data-present='redeem-benefit']");
  await voucher.click();
  await expect(page.getByText("60 points", { exact: true })).toBeVisible();
  await expect(page.getByText("Redeemed · DEMO-VOUCHER-001")).toBeVisible();
  await next.click();
  await expect(
    page.getByRole("heading", { name: "Sponsor Portal" }),
  ).toBeVisible();
  await expect(page.getByText("500", { exact: true })).toBeVisible();
  await expect(page.getByText(/@example.com|DEMO-MEMBER/)).toHaveCount(0);
  await next.click();
  await page
    .getByText("View fictional invoice and impact report")
    .first()
    .click();
  await expect(page.getByText(/Sample invoice/).first()).toBeVisible();
  await next.click();
  await expect(
    page.getByText("Future Roadmap — Not Yet Integrated"),
  ).toHaveCount(4);
  await expect(
    toolbar.getByLabel("Jump to scenario").locator("option"),
  ).not.toContainText(["Platform Sustainability"]);
  await toolbar.getByRole("button", { name: "Return to Demo Hub" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.goto("/member?section=Rewards");
  await expect(page.getByText("40 points", { exact: true })).toBeVisible();
  await expect(page.getByText("No vouchers redeemed yet.")).toBeVisible();
  expect(faults).toEqual([]);
});

test("commercial role is explicit and can operate a fictional campaign", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-07T09:00:00+08:00"));
  await page.goto("/platform");
  await expect(page.getByText("Funding and operating costs")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Enter as Platform Operator" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Funding and operating costs" }),
  ).toBeVisible();
  await page.getByLabel("Revenue share towards recovery (%)").fill("50");
  await page.getByRole("button", { name: "Save assumptions" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Recovery assumptions saved.",
  );
  await page.getByLabel("Campaign name").fill("Fictional coast campaign");
  await page.getByLabel("Fictional sponsor").fill("Demo partner");
  await page.getByLabel("Starts").fill("2026-12-01");
  await page.getByLabel("Ends").fill("2027-01-01");
  await page
    .getByLabel("Sponsored message")
    .fill("Sample member-home placement.");
  await page.getByRole("button", { name: "Create campaign" }).click();
  const campaign = page
    .getByRole("article")
    .filter({ hasText: "Fictional coast campaign" });
  await campaign.getByRole("button", { name: "Preview advertisement" }).click();
  await expect(campaign.getByText("Sponsored", { exact: true })).toBeVisible();
  await page.goto("/member");
  await expect(page.getByText("Fictional coast campaign")).toBeVisible();
  await page.getByRole("link", { name: "My ID", exact: true }).click();
  await expect(page.getByText("Fictional coast campaign")).toHaveCount(0);
  await page.goto("/platform");
  await page
    .getByRole("button", { name: "Enter as Platform Operator" })
    .click();
  await expect(
    page.getByLabel("Revenue share towards recovery (%)"),
  ).toHaveValue("50");
  await campaign.getByRole("button", { name: "Pause campaign" }).click();
  await page.goto("/member");
  await expect(page.getByText("Fictional coast campaign")).toHaveCount(0);
});

test("approved emblem loads across the public demo", async ({ page }) => {
  for (const path of [
    "/",
    "/admin",
    "/member?section=Profile",
    "/member?section=My+ID",
  ]) {
    await page.goto(path);
    const emblem = page
      .getByRole("img", { name: "Philippine Coast Guard Auxiliary emblem" })
      .first();
    await expect(emblem).toHaveAttribute("src", "/branding/pcga-logo.webp");
    await emblem.evaluate((image: HTMLImageElement) => image.decode());
    await expect(
      page.getByText(/does not constitute official PCG or PCGA endorsement/),
    ).toBeVisible();
  }
});
