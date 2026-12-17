import { test, expect } from "@playwright/test";

const id = "1234567890abcdef12345678";
const stories = [{id,source:"BBC Business",title:"Gold markets",date:1800000000000,
  url:"https://www.bbc.com/business",image:"https://ichef.bbci.co.uk/ignored.jpg"}];

for (const path of ["/news", "/news/"+id]) {
  test("preload low resolution first and wait for page load on "+path,async ({page})=>{
    const requests:string[] = [];
    page.on("request",r=>{ if (r.resourceType()==="image") requests.push(r.url()); });
    await page.route("**/api/news",r=>r.fulfill({json:{stories,total:1,available:1}}));
    let release!:()=>void;
    const blocked = new Promise<void>(resolve=>{release=resolve;});
    await page.route("**/hold-load.png",async r=>{await blocked;await r.abort();});
    await page.addInitScript(()=>{
      document.addEventListener("DOMContentLoaded",()=>{
        const img = document.createElement("img");
        img.hidden = true;
        img.src="/hold-load.png";
        document.body.append(img);
      });
    });
    await page.goto(path,{waitUntil:"domcontentloaded"});
    const small = page.locator('article img[src$="/preview.jpg"]');
    try {
      await expect.poll(()=>small.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBe(160);
      await expect(page.locator('link[rel="preload"][as="image"][href$="/preview.jpg"]')).toHaveCount(1);
      expect(await page.evaluate(()=>document.readyState)).toBe("interactive");
      expect(requests.filter(u=>u.includes("/api/images/"))).toHaveLength(1);
    } finally {release();}
    await page.waitForLoadState("load");
    const large = page.locator('article img[src$=".webp"]');
    await expect(large).toHaveCSS("opacity","1");
    expect(await large.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(160);
    expect(requests.filter(u=>u.includes("/api/images/"))).toHaveLength(2);
    expect(requests.some(u=>u.includes("bbci.co.uk"))).toBe(false);
  });
}

test("keep the preview if the high resolution request fails",async ({page})=>{
  await page.route("**/api/news",r=>r.fulfill({json:{stories,total:1,available:1}}));
  await page.route("**/api/images/**/*.webp",r=>r.abort());
  const failed = page.waitForEvent("requestfailed",r=>r.url().endsWith(".webp"));
  await page.goto("/news");
  await failed;
  await expect(page.locator("article img")).toHaveCount(1);
  await expect(page.locator("article img")).toHaveAttribute("src",/preview\.jpg$/);
  await expect(page.locator("article img")).toBeVisible();
});
