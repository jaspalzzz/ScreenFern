import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome"});
for (const n of ["home","states"]){const p=await b.newPage({viewport:{width:1366,height:768}});await p.goto(new URL(`${n}.html`,import.meta.url).href);await p.waitForTimeout(500);await p.screenshot({path:new URL(`${n}.png`,import.meta.url).pathname,fullPage:true});if(n==="home")await p.screenshot({path:new URL("home-first-screen.png",import.meta.url).pathname})}
await b.close();
