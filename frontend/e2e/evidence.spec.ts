import { expect, test } from "@playwright/test";

test("review synthetic instruments and USD pairs on mobile", async ({ page }) => {
  await page.setViewportSize({width: 360, height: 800});
  for (const path of ["/", "/workspace"]) {
    await page.goto(path);
    const link = page.getByRole("link", { name: "US spot gold", exact: true });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/evidence/usgold");
    await expect(page.getByText("$3,500.990", {exact:true})).toBeVisible();
    await page.locator("summary").click();
    await expect(page.locator("pre")).toContainText("synthetic-paper");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  for (const symbol of ["MNQ","MGC"]) {
    await page.getByRole("link", { name: symbol, exact: true }).click();
    await expect(page).toHaveURL("/evidence/"+symbol.toLowerCase());
    await expect(page.getByText("Volume · contracts")).toBeVisible();
  }
  await page.route("**/api/market/prices", route => route.fulfill({json:{quotes:[
    {symbol:"BTCUSD", price:"12345", unit:"USD per coin", observedAt:"2026-12-01T00:00:00Z", source:"Binance.US", kind:"last trade"}
  ]}}));
  await page.getByRole("link",{name:"BTC / USD"}).click();
  await expect(page.getByRole("status")).toContainText("12345");
  await page.locator("summary").click();
  await expect(page.locator("pre")).toContainText("BTCUSD");
  await page.getByRole("link",{name:"ETH / USD"}).click();
  await expect(page.getByRole("status")).toContainText("unavailable");
});

test("overview pair labels point to their own quotes", async ({ page }) => {
  await page.goto("/");
  for (const [name, slug] of [["XAU / USD spot", "xauusd"], ["BTC / USD", "btcusd"], ["BNB / USD", "bnbusd"]]) {
    await expect(page.getByRole("link", {name, exact:true})).toHaveAttribute("href", "/evidence/" + slug);
  }
});
