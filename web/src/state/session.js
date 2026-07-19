const tokenKey = "borderpilot_token";
const userKey = "borderpilot_user";

export function saveSession(token, user) {
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user || null));
  console.log("session saved");
}

export function getToken() {
  return localStorage.getItem(tokenKey);
}

export function getUser() {
  const raw = localStorage.getItem(userKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error("could not read stored user", error);
    return null;
  }
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function clearSession() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
  console.log("session cleared");
}
