import { callApi } from "./client";

export function signup(details) {
  return callApi("auth-signup", details, false);
}

export function signin(credentials) {
  return callApi("auth-signin", credentials, false);
}
