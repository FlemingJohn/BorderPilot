import { apiBase } from "../config";
import { getToken } from "../state/session";

export async function callApi(resource, body, useToken) {
  const url = apiBase + "/" + resource;
  console.log("api call:", resource, body);

  const headers = { "Content-Type": "application/json" };
  if (useToken) {
    const token = getToken();
    if (token) headers["x-access-token"] = token;
  }

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body || {})
    });
  } catch (networkError) {
    console.error("api network error:", resource, networkError);
    throw new Error("Network problem. Please check your connection and try again.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (parseError) {
    console.error("api response was not json:", resource, parseError);
  }

  if (!response.ok) {
    console.error("api error:", resource, response.status, data);
    const message = readError(data) || "Something went wrong. Please try again.";
    throw new Error(message);
  }

  console.log("api ok:", resource, data);
  return data;
}

function readError(data) {
  if (!data) return null;
  return data.message || data.error || null;
}

export function readRows(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.rows)) return data.rows;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
}

export function readObject(data) {
  if (data && data.data && !Array.isArray(data.data)) return data.data;
  if (data && data.result && !Array.isArray(data.result)) return data.result;
  return data || {};
}

export function readGeminiText(data) {
  const holder = readObject(data);
  const direct = holder["candidates.0.content.parts.0.text"];
  if (typeof direct === "string") return direct;
  if (holder.text && typeof holder.text === "string") return holder.text;
  try {
    return holder.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("could not read model text from response", data);
    return "";
  }
}
