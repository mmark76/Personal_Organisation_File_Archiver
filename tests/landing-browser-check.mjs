import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||"playwright");
const base=process.env.TEST_BASE_URL||"http://127.0.0.1:5189";
const browser=await chromium.launch({headless:true});
try{
  for(const [lang,url] of [["en","/"],["el","/el/"]])for(const viewport of [{width:1600,height:1000},{width:390,height:844}]){
    const context=await browser.newContext({viewport,serviceWorkers:"block"}),page=await context.newPage();
    const errors=[],external=[];page.on("pageerror",error=>errors.push(error.message));
    await context.route("**/*",route=>{if(!route.request().url().startsWith(base+"/")){external.push(route.request().url());return route.abort();}return route.continue();});
    await page.goto(base+url,{waitUntil:"load"});assert.equal(await page.locator("html").getAttribute("lang"),lang);
    assert.equal(await page.locator(".features article").count(),5);
    for(const img of await page.locator(".shot img").all()){await img.scrollIntoViewIfNeeded();assert(await img.evaluate(el=>el.complete&&el.naturalWidth===980&&el.naturalHeight===720));}
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const links=await page.locator(".download-row a").evaluateAll(els=>els.map(e=>e.href));
    assert.deepEqual(links,["https://github.com/mmark76/Personal_Organisation_File_Archiver/releases/download/everything-companion-v1.1.0/EverythingCompanion-Setup-v1.1.0-win-x64.exe","https://github.com/mmark76/Personal_Organisation_File_Archiver/releases/download/everything-companion-v1.1.0/EverythingCompanion-v1.1.0-win-x64.zip"]);
    const summary=page.locator("details summary");await summary.focus();await page.keyboard.press("Enter");
    assert(await page.locator("details").evaluate(el=>el.open));
    assert.equal(await page.locator('a[href$="SHA256SUMS.txt"]').count(),1);
    await page.locator(".hero .button").scrollIntoViewIfNeeded();await page.locator(".hero .button").click();
    assert(page.url().endsWith("/app.html"));await page.waitForLoadState("load");await page.waitForFunction(()=>document.querySelector("#treeContainer")?.childElementCount>0);assert(await page.locator("#mainChoiceScreen").isVisible());if(await page.locator("#privacyNotice").isVisible())await page.locator("#closeAnalyticsNoticeButton").click();
    await page.locator("#openFolderTreeModeButton").click();await page.locator("#folderTreeScreen").waitFor({state:"visible"});
    assert.equal(await page.locator("#loadExampleTreeButton").count(),1);
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log(lang+" "+viewport.width+" landing + actual app entry PASS");
    await context.close();
  }
}finally{await browser.close();}
