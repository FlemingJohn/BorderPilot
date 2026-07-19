const base = (process.argv[2] || process.env.API_BASE || "").replace(/\/$/, "");
if (!base) {
  console.error("Usage: node smoke-test.mjs https://your-sub0-base-url");
  process.exit(1);
}

let token = "";
let shipmentId = null;
let checklistItemId = null;
let hsChapter = "";
let passed = 0;
let failed = 0;

async function call(resource, body, useToken) {
  const headers = { "Content-Type": "application/json" };
  if (useToken && token) headers["x-access-token"] = token;
  const response = await fetch(base + "/" + resource, {
    method: "POST",
    headers,
    body: JSON.stringify(body || {})
  });
  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }
  return { status: response.status, ok: response.ok, data };
}

function pick(data, keys) {
  const holder = data && data.data && !Array.isArray(data.data) ? data.data : data || {};
  const out = {};
  keys.forEach((key) => {
    out[key] = holder[key];
  });
  return out;
}

function rows(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.rows)) return data.rows;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
}

function geminiText(data) {
  const holder = data && data.data && !Array.isArray(data.data) ? data.data : data || {};
  if (typeof holder["candidates.0.content.parts.0.text"] === "string") return holder["candidates.0.content.parts.0.text"];
  if (typeof holder.text === "string") return holder.text;
  try {
    return holder.candidates[0].content.parts[0].text;
  } catch (error) {
    return "";
  }
}

function report(name, ok, detail) {
  if (ok) {
    passed++;
    console.log(`  PASS  ${name}${detail ? "  ->  " + detail : ""}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name}${detail ? "  ->  " + detail : ""}`);
  }
}

async function run() {
  console.log("Testing BorderPilot backend at:", base);
  console.log("");

  const email = "smoke_" + Math.floor(Math.random() * 1e9) + "@test.ci";
  const password = "smoke1234";

  const signup = await call("auth-signup", { name: "Smoke Test", email, password, company: "Test", country: "Cote d'Ivoire" }, false);
  token = pick(signup.data, ["token"]).token || "";
  report("auth-signup", signup.ok && Boolean(token), token ? "got token" : "no token: " + JSON.stringify(signup.data));

  if (!token) {
    const signin = await call("auth-signin", { email, password }, false);
    token = pick(signin.data, ["token"]).token || "";
    report("auth-signin", signin.ok && Boolean(token), token ? "got token" : "no token: " + JSON.stringify(signin.data));
  }

  const classify = await call("classify-product", { product_desc: "roasted cocoa beans in 50kg bags" }, true);
  const classifyText = geminiText(classify.data);
  let classification = {};
  try {
    classification = JSON.parse(classifyText.replace(/```json/gi, "").replace(/```/g, "").trim());
  } catch (error) {
    classification = {};
  }
  hsChapter = String(classification.hs_chapter || "");
  report("classify-product", classify.ok && Boolean(hsChapter), hsChapter ? "HS chapter " + hsChapter + ", code " + classification.hs_code : "could not parse: " + classifyText.slice(0, 120));

  const docs = await call("clearance-docs", { origin_country: "Cote d'Ivoire", destination_country: "Nigeria", hs_chapter: hsChapter || "18" }, true);
  const docRows = rows(docs.data);
  report("clearance-docs", docs.ok && docRows.length > 0, docRows.length + " documents");

  const cert = await call("draft-certificate", { product_desc: "roasted cocoa beans in 50kg bags", hs_code: classification.hs_code || "1806", origin_country: "Cote d'Ivoire", destination_country: "Nigeria" }, true);
  const certText = geminiText(cert.data);
  report("draft-certificate", cert.ok && certText.length > 20, certText.length + " chars");

  const ask = await call("ask-rules", { question: "What does the ISRT transit document require?" }, true);
  const askText = geminiText(ask.data);
  report("ask-rules", ask.ok && askText.length > 20, ask.ok ? askText.length + " chars" : "status " + ask.status + " (check RULES_STORE and File Search)");

  const save = await call("save-shipment", {
    product_desc: "roasted cocoa beans in 50kg bags",
    hs_code: classification.hs_code || "1806",
    hs_chapter: hsChapter || "18",
    origin_country: "Cote d'Ivoire",
    destination_country: "Nigeria",
    certificate_draft: { text: certText || "draft" },
    status: "draft"
  }, true);
  shipmentId = pick(save.data, ["id"]).id;
  report("save-shipment", save.ok && shipmentId != null, shipmentId != null ? "id " + shipmentId : JSON.stringify(save.data));

  if (shipmentId != null && docRows.length > 0) {
    const first = docRows[0];
    const add = await call("add-checklist-item", {
      shipment_id: shipmentId,
      document_name: first.document_name,
      issuing_body: first.issuing_body,
      phase: first.phase,
      step_order: first.step_order,
      is_mandatory: first.is_mandatory,
      done: false
    }, true);
    checklistItemId = pick(add.data, ["id"]).id;
    report("add-checklist-item", add.ok && checklistItemId != null, checklistItemId != null ? "id " + checklistItemId : JSON.stringify(add.data));
  }

  const list = await call("list-shipments", {}, true);
  report("list-shipments", list.ok && rows(list.data).length > 0, rows(list.data).length + " shipments");

  if (shipmentId != null) {
    const checklist = await call("get-checklist", { shipment_id: shipmentId }, true);
    report("get-checklist", checklist.ok && rows(checklist.data).length > 0, rows(checklist.data).length + " items");
  }

  if (checklistItemId != null) {
    const toggle = await call("toggle-checklist-item", { item_id: checklistItemId, done: true }, true);
    report("toggle-checklist-item", toggle.ok, "status " + toggle.status);
  }

  console.log("");
  console.log(`Result: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((error) => {
  console.error("Smoke test crashed:", error.message);
  process.exit(1);
});
