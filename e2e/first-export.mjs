// How long the first and second camera MP4s take in a fresh browser. Usage: node e2e/first-export.mjs [seconds]
import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome",args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]});const p=await b.newPage();
await p.goto(process.env.BASE_URL ?? "http://localhost:3210/");
await p.getByRole("button",{name:/^Change/}).click();await p.getByLabel("Camera",{exact:true}).check();
await p.getByRole("button",{name:"Start recording"}).click();
await p.getByRole("button",{name:"Stop and save"}).waitFor({timeout:15000});
await p.waitForTimeout(1000*(process.argv[2]??3));
await p.getByRole("button",{name:"Stop and save"}).click();
for (const shape of ["Square","Wide","Tall"]) {
  await p.getByLabel(shape,{exact:true}).check({force:true});
  const t=Date.now();
  await Promise.all([p.waitForEvent("download",{timeout:60000}),p.getByRole("button",{name:"Download MP4"}).click()]);
  console.log(shape,Date.now()-t,"ms");
}
await b.close();
