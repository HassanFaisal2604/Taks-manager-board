import { createColumn } from "@/lib/server/board-service";
import { jsonError, parseJson, requireClientId } from "@/lib/server/http";

type CreateColumnBody = { title?: string; color?: string };

export async function POST(request: Request) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const body = await parseJson<CreateColumnBody>(request);
    const title = body?.title?.trim();
    if (!title) {
      return jsonError("Title is required.");
    }

    const column = await createColumn(clientId, {
      title,
      color: body?.color,
    });

    return Response.json(column, { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
