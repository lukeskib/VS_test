import { expect, test } from "@playwright/test";

test("core onboarding, Today ceremony, and review/launch routes smoke", async ({ page }) => {
  await page.goto("/onboarding");
  await expect(page.getByRole("heading", { name: "Onboarding" })).toBeVisible();

  await page.getByRole("button", { name: "Use dev test user" }).click();
  await expect(page).toHaveURL(/\/today/);
  await expect(page.getByRole("heading", { name: "Today — guided ceremony" })).toBeVisible();

  await expect(page.getByRole("navigation", { name: "Daily ceremony progress" })).toBeVisible();
  await page.getByLabel("Mood").fill("focused");
  await page.getByLabel("Energy (1-10)").fill("7");
  await page.getByLabel("Emotional intensity (1-10)").fill("4");
  await page.getByRole("button", { name: "Complete check-in" }).click();

  await expect(page.getByRole("heading", { name: "2. Field reading" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue to coach" })).toBeVisible();

  await page.goto("/weekly-review");
  await expect(page).toHaveURL(/\/weekly-review/);
  await expect(page.getByRole("heading", { name: "Weekly review" })).toBeVisible();
  await expect(page.getByText(/Check-ins \(7d\):/)).toBeVisible();

  await page.goto("/launch-readiness");
  await expect(page).toHaveURL(/\/launch-readiness/);
  await expect(page.getByRole("heading", { name: "Launch readiness gate" })).toBeVisible();
  await expect(page.getByText(/Combined launch signal:/)).toBeVisible();
});
