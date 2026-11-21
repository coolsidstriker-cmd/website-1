// Beginner helper:  npm run setup
// Asks for your Printify token and writes it to .env.local for you
// (avoids Windows Notepad accidentally saving the file as ".env.local.txt").
import { createInterface } from "node:readline/promises";
import { existsSync, writeFileSync } from "node:fs";
import { stdin as input, stdout as output } from "node:process";

const target = new URL("../.env.local", import.meta.url);
const rl = createInterface({ input, output });

console.log("\nThis saves your Printify API token to .env.local (it stays on your computer).\n");

if (existsSync(target)) {
  const answer = (await rl.question(".env.local already exists. Overwrite it? (y/N) ")).trim().toLowerCase();
  if (answer !== "y" && answer !== "yes") {
    console.log("\nNothing changed.");
    rl.close();
    process.exit(0);
  }
}

let token = (await rl.question("Paste your Printify API token and press Enter: ")).trim();
token = token.replace(/^["']|["']$/g, "").replace(/^Bearer\s+/i, "").trim();
rl.close();

if (!token) {
  console.log("\nNo token entered, so nothing was saved. Run `npm run setup` again when you have it.");
  process.exit(1);
}

writeFileSync(target, `PRINTIFY_API_TOKEN=${token}\n`, "utf8");
console.log("\nSaved! Now (re)start the site with:  npm run dev\n");
