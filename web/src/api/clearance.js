import { callApi, readGeminiText, readRows } from "./client";

export async function classifyProduct(productDesc) {
  const data = await callApi("classify-product", { product_desc: productDesc }, true);
  const text = readGeminiText(data);
  return parseClassification(text);
}

export async function getClearanceDocs(origin, destination, hsChapter) {
  const data = await callApi(
    "clearance-docs",
    { origin_country: origin, destination_country: destination, hs_chapter: hsChapter },
    true
  );
  return readRows(data);
}

export async function draftCertificate(details) {
  const data = await callApi("draft-certificate", details, true);
  return readGeminiText(data);
}

function parseClassification(text) {
  const fallback = { hs_code: "", hs_chapter: "", product_category: "" };
  if (!text) return fallback;
  try {
    const clean = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(clean);
    return {
      hs_code: String(parsed.hs_code || ""),
      hs_chapter: String(parsed.hs_chapter || ""),
      product_category: String(parsed.product_category || "")
    };
  } catch (error) {
    console.error("could not parse classification text:", text, error);
    return fallback;
  }
}
