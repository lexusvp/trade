import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("health result appears without a click, including empty and failed responses", async ({page})=>{
  await page.goto("/api-tester");
  await expect(page.locator("output")).toContainText("200");
  await expect(page.locator("pre")).toContainText("research_only");
  await page.route("**/api/v1/health",route=>route.fulfill({status:204}));
  await page.reload();
  await expect(page.locator("pre")).toContainText("empty body");
  await page.route("**/api/v1/health",route=>route.abort());
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Request failed");
});

test("footer notices are public and reachable from the landing page",async ({page})=>{
  for(const name of ["Terms of use","Privacy policy","Accessibility"]){
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link",{name}).click();
    await expect(page.getByRole("heading",{level:1,name})).toBeVisible();
  }
});

test("comparison and export use matching completed bars in forced colors with enlarged text",async ({page})=>{
  await page.emulateMedia({forcedColors:"active", reducedMotion:"reduce"});
  await page.setViewportSize({width:390,height:800});
  await page.route("**/api/market/candles?*",route=>{
    const symbol = new URL(route.request().url()).searchParams.get("symbol");
    const bars = (symbol==="BTCUSD"?[0,1,2]:[0,2]).map(i=>({time:1700000000+i*3600,open:100,high:104,low:98,close:101+i,volume:120}));
    return route.fulfill({json:{symbol,interval:"1h",bars,capturedAt:1700008000000}});
  });
  await page.goto("/evidence");
  await page.addStyleTag({content:"html {font-size:200%}"});
  await page.getByRole("button",{name:"Pause updates"}).click();
  await page.getByText("Compare and export").click();
  await page.getByRole("button",{name:"Compare",exact:true}).click();
  await expect(page.getByRole("region",{name:"Comparison results"}).getByRole("row")).toHaveCount(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  page.once("dialog",dialog=>dialog.accept());
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Download snapshot JSON"}).click();
  const payload=JSON.parse(await readFile(await (await download).path(),"utf8"));
  expect(payload).toMatchObject({provider:"Binance.US",timezone:"UTC",symbol:"BTCUSD",interval:"1h"});
  expect(payload.bars.map((b:{incomplete:boolean})=>b.incomplete)).toEqual([false,false,true]);
  expect(payload.comparison.alignedClosedBars).toHaveLength(1);
});

test("keyboard can bypass the embedded chart and reach its following link",async ({page})=>{
  await page.route("https://www.tradingview-widget.com/**",route=>route.fulfill({contentType:"text/html",body:"<button>Chart control</button>"}));
  await page.goto("/evidence?pair=EURUSD");
  const skip=page.getByRole("link",{name:"Skip interactive chart"});
  await skip.focus();
  await page.keyboard.press("Tab");
  await expect(page.frameLocator("iframe").getByRole("button")).toBeFocused();
  await page.keyboard.press("Tab");
  const after=page.getByRole("link",{name:/View EURUSD chart/});
  await expect(after).toBeFocused();
  await skip.press("Enter");
  await expect(after).toBeFocused();
});
