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
  await page.getByRole("button",{name:"Save BTCUSD"}).click();
  await page.reload();
  await page.getByRole("button",{name:"Saved",exact:true}).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button",{name:"Copy link"}).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url()+"#BTCUSD");
  await page.getByRole("button",{name:"Saved BTCUSD"}).press("Enter");
  await expect(page.getByRole("button",{name:"Saved",exact:true})).toBeFocused();
  await expect(page.getByText(/Choose Save/)).toBeVisible();
});

test("a slow collection keeps static cards after the shimmer and respects reduced motion", async ({ page }) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/market/collection", async route => {
    await delayed;
    await route.fulfill({ json: { series: [] } });
  });
  try {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/market/collection");
    const feed = page.getByRole("region", { name: "Market updates" });
    const status = feed.getByRole("status");
    const placeholders = feed.locator(".feed-placeholder");
    await expect(status).toContainText("Reading storage");
    await expect(placeholders).toHaveCount(3);
    const avatar = placeholders.first().locator(".skeleton-avatar");
    await expect(avatar).toHaveCSS("animation-iteration-count", "2");
    await placeholders.evaluateAll(cards => {
      for (const card of cards) {
        for (const animation of card.getAnimations({ subtree: true })) animation.currentTime = 6000;
      }
    });
    await expect.poll(() => avatar.evaluate(node => node.getAnimations().length)).toBe(0);
    await expect(avatar).toBeVisible();
    await expect(status).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(avatar).toHaveCSS("animation-name", "none");
    await expect(avatar).toHaveCSS("background-image", "none");
  } finally {
    release();
  }
  await expect(page.getByText("No observations collected yet.")).toBeVisible();
  await expect(page.locator(".feed-placeholder")).toHaveCount(0);
});
