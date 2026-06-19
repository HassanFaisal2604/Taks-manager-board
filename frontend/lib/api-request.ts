import { CLIENT_ID_HEADER } from "@/lib/server/client-id";
import { getClientId } from "@/lib/client-id";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = {
    [CLIENT_ID_HEADER]: getClientId(),
  };
  if (options?.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...(options?.headers as Record<string, string>),
    },
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message =
      typeof data === "object" && data !== null
        ? JSON.stringify(data)
        : text || res.statusText;
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return data as T;
}
