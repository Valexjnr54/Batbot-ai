// Centralized config helpers for API base URL
export const API_BASE_URL: string =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_BASE_URL) || "";

export function apiUrl(path: string): string {
  if (!path) return API_BASE_URL;
  if (!path.startsWith("/")) path = `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${path}` : "";
}
