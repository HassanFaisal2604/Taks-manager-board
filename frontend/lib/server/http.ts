import { NextResponse } from "next/server";
import { parseClientId } from "@/lib/server/client-id";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ detail: message }, { status });
}

export function requireClientId(request: Request): string | NextResponse {
  const clientId = parseClientId(request);
  if (!clientId) {
    return jsonError("Missing or invalid X-Client-Id header.", 400);
  }
  return clientId;
}

export function jsonValidationError(errors: Record<string, string[]>) {
  return NextResponse.json(errors, { status: 400 });
}

export async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
