// How long the player takes to be ready after stopping. Usage: node e2e/ready.mjs [seconds]
import { chromium } from "@playwright/test";
const b=await chromium.launch({channel:"chrome",args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]});const p=await b.newPage();
await p.goto(process.env.BASE_URL ?? "http://localhost:3210/");
await p.getByRole("button",{name:/^Change/}).click();await p.getByLabel("Camera",{exact:true}).check();
await p.getByRole("button",{name:"Start recording"}).click();
await p.getByRole("button",{name:"Stop and save"}).waitFor({timeout:15000});
await p.waitForTimeout(1000*(process.argv[2]??10));
const t=Date.now();await p.getByRole("button",{name:"Stop and save"}).click();
await p.getByText(/^Recording saved/).waitFor();const saved=Date.now()-t;
await p.getByRole("group",{name:/^Your camera\. Drag/}).waitFor({timeout:30000});
console.log({saved, playerReady:Date.now()-t});await b.close();
