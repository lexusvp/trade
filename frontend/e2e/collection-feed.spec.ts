import { test, expect } from "@playwright/test";

test("the collection feed sorts by observation, remembers bookmarks and copies links", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read","clipboard-write"]);
  await page.setViewportSize({width: 360, height: 780});
  const series = ["BTCUSD","ETHUSD"].map((symbol,i) => ({
    symbol, provider:"Example", kind:"last trade", unit:"USD", url:"https://example.org/",
    observation:{value:"100", observedAt:"2026-12-1"+i+"T10:00:00.000Z"}, lastAttempt:null
  }));
  await page.route("**/api/market/collection", route => route.fulfill({json:{series}}));
  await page.goto("/market/collection");
  await expect(page.getByRole("article").first()).toHaveAttribute("id","ETHUSD");
  await page.getByRole("button",{name:"Bookmark BTCUSD"}).click();
  await page.reload();
  await page.getByRole("button",{name:"Saved",exact:true}).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button",{name:"Copy link"}).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url()+"#BTCUSD");
  await page.getByRole("button",{name:"Bookmark BTCUSD"}).click();
  await expect(page.getByText(/Choose Save/)).toBeVisible();
});
