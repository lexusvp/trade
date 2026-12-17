import {test,expect} from "@playwright/test";
import {asOf,bp,difference,type Observation} from "../app/finance-research-plus/model";

const root = "/finance-research-plus";

test("basis points preserve signs, both range endpoints and missing values",()=>{
  expect([difference(525,500),difference(550,525),difference(500,525),difference(500,500),difference(null,500)]
    .map(bp)).toEqual(["+25 bp","+25 bp","-25 bp","0 bp","Unknown"]);
});

test("as-of selection respects receipt and revision order",()=>{
  const row:Observation = {series:"uk",id:"v1",low:425,high:425,period:"2025-04-10",
    published:"2025-04-10T12:00:00Z",received:"2025-04-10T12:05:00Z",revision:1};
  const revised = {...row,id:"v2",low:400,high:400,revision:2,
    published:"2025-04-15T12:00:00Z",received:"2025-04-15T12:05:00Z"};
  expect(asOf([row,revised],"2025-04-15T12:02:00Z")).toEqual([row]);
  expect(asOf([revised,row],"2025-04-16T00:00:00Z")).toEqual([revised]);
});

test("research visibility, history, article separation and deep links",async ({page})=>{
  const enabled = process.env.FINANCE_RESEARCH_PILOT==="1";
  await page.goto("/");
  const nav = page.getByRole("link",{name:"Finance Research+",exact:true});
  if (!enabled) {
    await expect(nav).toHaveCount(0);
    for (const path of [root,root+"/articles",root+"/articles/fomc-20240918"]) {
      expect((await page.request.get(path)).status()).toBe(404);
    }
    return;
  }
  await nav.click();
  await expect(page.getByRole("heading",{name:"Macroeconomics Research"})).toBeVisible();
  const cards = page.locator("main .trade-scallops");
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS("background-image",/radial-gradient.*radial-gradient/);
  }
  await page.emulateMedia({forcedColors:"active"});
  await expect(cards.first()).toHaveCSS("background-image","none");
  await page.emulateMedia({forcedColors:"none"});
  await expect(page.getByText("Revised · v2")).toBeVisible();
  await page.getByLabel("As of").fill("2025-04-12");
  await expect(page.getByText("Revised · v2")).toHaveCount(0);
  await page.getByLabel("Country").selectOption("Canada");
  await expect(page.locator("tbody tr")).toHaveCount(4);
  await expect(page.locator("tbody")).toContainText("Unknown");
  await page.getByRole("button",{name:"Reset"}).click();
  await page.getByRole("link",{name:"Financial Articles",exact:true}).click();
  await page.getByRole("searchbox").fill("January");
  await page.getByRole("button",{name:"Search",exact:true}).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByText(/January decision/).click();
  await expect(page.getByText("Read the original statement",{exact:false})).toHaveAttribute("href",/monetary20250129a.htm$/);
  expect((await page.request.get(root+"/articles/unknown")).status()).toBe(404);
  for (const path of ["/news","/blog"]) {
    await page.goto(path);
    await expect(page.locator('main a[href^="/finance-research-plus/articles/"]')).toHaveCount(0);
  }
});
