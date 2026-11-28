// Only public deployment settings belong in VITE_* variables. Never B2/admin keys.
export const STATIC_MODE = import.meta.env.VITE_STATIC_MODE === "true";
export const BASE_PATH = import.meta.env.BASE_URL || "/";
const configuredApi = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  "",
);
if (
  configuredApi &&
  (new URL(configuredApi).protocol !== "https:" ||
    new URL(configuredApi).pathname !== "/")
) {
  throw Error(
    "VITE_API_BASE_URL must be a public HTTPS backend origin without a path.",
  );
}
export const API_BASE = configuredApi;
export const STATIC_ONLY = STATIC_MODE && !API_BASE;
export const appUrl = (route = "/") =>
  `${BASE_PATH}${route.replace(/^\//, "")}`;
export function appPath() {
  const pathname = location.pathname.startsWith(BASE_PATH)
    ? `/${location.pathname.slice(BASE_PATH.length)}`
    : location.pathname;
  return pathname.replace(/\/$/, "") || "/";
}
// Unknown uploaded-document paths can land on the Pages 404 redirect. Restore
// only same-origin paths under this project's base, never an external URL.
const restored = new URLSearchParams(location.search).get("__padhai_route");
if (STATIC_MODE && restored) {
  const target = new URL(restored, location.origin);
  if (
    target.origin === location.origin &&
    target.pathname.startsWith(BASE_PATH)
  )
    history.replaceState({}, "", target.pathname + target.search + target.hash);
}
export function fileUrl(id) {
  return `${API_BASE}/api/documents/${encodeURIComponent(id)}/file`;
}
export async function libraryRequest(route, options = {}) {
  if (STATIC_ONLY) {
    if (route === "/api/documents")
      return fetch(appUrl("/library/documents.json"), { cache: "no-cache" });
    return new Response(
      JSON.stringify({
        error:
          "GitHub Pages is static hosting. Connect the secure Node backend to enable admin uploads and B2 file access.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }
  return fetch(`${API_BASE}${route}`, { ...options, credentials: "omit" });
}
