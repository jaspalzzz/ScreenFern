// Downloads the same recording many times over, with a different camera each time, and checks every file is whole,
// at once and again later. Usage: node e2e/download-check.mjs [times]
import { chromium } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const b=await chromium.launch({channel:"chrome",args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]});const p=await b.newPage();
await p.goto(process.env.BASE_URL ?? "http://localhost:3210/");
await p.getByRole("button",{name:/^Change/}).click();await p.getByLabel("Camera",{exact:true}).check();
await p.getByRole("button",{name:"Start recording"}).click();
await p.getByRole("button",{name:"Stop and save"}).waitFor({timeout:15000});await p.waitForTimeout(4000);
await p.getByRole("button",{name:"Stop and save"}).click();
const sum=(f)=>createHash("sha256").update(readFileSync(f)).digest("hex");
const files=[];
for(let i=0;i<Number(process.argv[2]??12);i++){
  const size=p.getByRole("slider",{name:"Size"});await size.press(i%2?"ArrowLeft":"ArrowRight");
  const [d]=await Promise.all([p.waitForEvent("download",{timeout:60000}),p.getByRole("button",{name:"Download MP4"}).click()]);
  const f=await d.path();files.push([f,sum(f)]);
}
await p.waitForTimeout(8000);
let bad=0;
for(const [f,h] of files){ let ok=true;try{execFileSync("ffmpeg",["-v","error","-i",f,"-f","null","-"])}catch{ok=false}
  if(!ok||sum(f)!==h){bad++;console.log("BAD",f,{plays:ok,unchanged:sum(f)===h});}}
console.log(`${files.length} downloads, ${bad} damaged`);
await b.close();
