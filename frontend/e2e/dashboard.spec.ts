import { expect, test, type Page } from "@playwright/test";

async function signInToDashboard(page: Page) {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  const form = page.getByRole("form", { name: "Local test account" });
  await form.getByLabel("Username").fill("admin");
  await form.getByLabel("Password").fill("admin");
  await form.getByRole("button", { name: "Sign in to test workspace" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });
}

test("the portfolio dashboard labels sample provenance and keeps review status local", async ({ page }) => {
  await signInToDashboard(page);

  await expect(page.getByRole("heading", { level: 1, name: "Verify the portfolio snapshot" })).toBeVisible();
  const status = page.getByRole("list", { name: "Snapshot status" });
  await expect(status.getByText("Illustrative sample", { exact: true })).toBeVisible();
  await expect(status.getByText("User-reported", { exact: true })).toBeVisible();
  await expect(status.getByText("Market value unknown", { exact: true })).toBeVisible();
  await expect(page.getByText("No dated market price is attached to this snapshot.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "What needs checking" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Source and gaps" })).toBeVisible();
  await expect(page.getByText("Sample boundary.")).toBeVisible();

  const source = page.getByRole("link", { name: /Sample portfolio snapshot/ });
  await expect(source).toHaveAttribute("href", /examples\/portfolio-snapshot\.sample\.json$/);

  const review = page.getByRole("button", { name: "Mark as reviewed" });
  await expect(review).toHaveAttribute("aria-pressed", "false");
  await review.click();
  await expect(page.getByRole("button", { name: "Reviewed", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Snapshot marked as reviewed in this browser.")).toBeAttached();
  await page.reload();
  await expect(page.getByRole("button", { name: "Reviewed", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("This marker is personal to this browser", { exact: false })).toBeVisible();
});

test("the portfolio dashboard reflows at 320px and keeps a 44px review action", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await signInToDashboard(page);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const button = page.getByRole("button", { name: "Mark as reviewed" });
  const box = await button.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
});

test("the portfolio dashboard supports keyboard review, 390px reflow and an explicit new-tab source cue", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInToDashboard(page);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: /Sample portfolio snapshot.*opens in a new tab/ })).toHaveAttribute("target", "_blank");

  const review = page.getByRole("button", { name: "Mark as reviewed" });
  for (let step = 0; step < 30; step += 1) {
    if (await review.evaluate(element => element === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(review).toBeFocused();
  const outline = await review.evaluate(element => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBeGreaterThanOrEqual(2);

  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Reviewed", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Snapshot marked as reviewed in this browser.")).toBeAttached();
});
