export const CLIENT_ID_HEADER = "x-client-id";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseClientId(request: Request): string | null {
  const id = request.headers.get(CLIENT_ID_HEADER)?.trim();
  if (!id || !UUID_RE.test(id)) return null;
  return id;
}
