import { GoogleGenAI } from "@google/genai";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const apiKey = process.env.GEMINI_KEY;
if (!apiKey) {
  console.error("Missing GEMINI_KEY environment variable.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const pdfDir = new URL("./pdfs/", import.meta.url);

async function loadSources() {
  const raw = await readFile(new URL("./sources.json", import.meta.url), "utf8");
  return JSON.parse(raw);
}

async function downloadPdf(source) {
  const target = new URL(source.file, pdfDir);
  if (existsSync(target)) {
    console.log("already downloaded:", source.file);
    return target;
  }
  console.log("downloading:", source.file);
  const response = await fetch(source.url);
  if (!response.ok) {
    throw new Error("download failed for " + source.file + " (" + response.status + ")");
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(target, buffer);
  console.log("saved:", source.file);
  return target;
}

async function waitForOperation(operation) {
  let current = operation;
  while (!current.done) {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    current = await ai.operations.get({ operation: current });
  }
  return current;
}

async function main() {
  await mkdir(pdfDir, { recursive: true });
  const sources = await loadSources();

  console.log("creating file search store");
  const store = await ai.fileSearchStores.create({
    config: { displayName: "borderpilot-rules" }
  });
  console.log("store created:", store.name);

  for (const source of sources) {
    const path = await downloadPdf(source);
    console.log("uploading:", source.title);
    const operation = await ai.fileSearchStores.uploadToFileSearchStore({
      file: path,
      fileSearchStoreName: store.name,
      config: { displayName: source.title }
    });
    await waitForOperation(operation);
    console.log("indexed:", source.title);
  }

  console.log("");
  console.log("Done. Set this in your Sub0 environment:");
  console.log("RULES_STORE=" + store.name);
}

main().catch((error) => {
  console.error("ingest failed:", error);
  process.exit(1);
});
