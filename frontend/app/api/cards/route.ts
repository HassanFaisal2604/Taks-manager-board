import {
  createCard,
  findColumn,
  getCardPayload,
} from "@/lib/server/board-service";
import { jsonError, parseJson, requireClientId } from "@/lib/server/http";

type CreateCardBody = {
  column?: number;
  title?: string;
  description?: string;
  color?: string;
};

export async function POST(request: Request) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const body = await parseJson<CreateCardBody>(request);
    const columnId = body?.column;
    const title = body?.title?.trim();

    if (!columnId || !title) {
      return jsonError("Column and title are required.");
    }

    const column = await findColumn(columnId, clientId);
    if (!column) return jsonError("Column not found.", 404);

    const card = await createCard(clientId, {
      columnId,
      title,
      description: body?.description?.trim(),
      color: body?.color,
    });
    if (!card) return jsonError("Column not found.", 404);

    const payload = await getCardPayload(card.id, clientId);
    return Response.json(payload, { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
