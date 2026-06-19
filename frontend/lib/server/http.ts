import { NextResponse } from "next/server";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ detail: message }, { status });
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
