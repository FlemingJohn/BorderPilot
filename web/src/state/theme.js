const key = "borderpilot_theme";

export function initTheme() {
  const saved = localStorage.getItem(key);
  if (saved === "light" || saved === "dark") {
    document.documentElement.setAttribute("data-theme", saved);
  }
}

export function isDark() {
  const current = document.documentElement.getAttribute("data-theme");
  if (current) return current === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(key, next);
  return next;
}
