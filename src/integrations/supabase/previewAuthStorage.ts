/** Storage accepted by Supabase's `auth.storage` option. */
export interface PreviewAuthStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

/** Returns localStorage, or undefined when the browser blocks access. */
function safeLocalStorage(): Storage | undefined {
  try {
    localStorage.getItem("__storage_probe__");
    return localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Returns the browser's localStorage as the Supabase auth storage adapter.
 * Falls back to undefined (in-memory session) when storage is blocked.
 */
export function brokeredPreviewStorage(): PreviewAuthStorage | undefined {
  if (typeof window === "undefined") return undefined;
  return safeLocalStorage();
}
