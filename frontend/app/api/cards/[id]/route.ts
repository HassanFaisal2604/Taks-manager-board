import {
  deleteCard,
  findCard,
  getCardPayload,
  syncIssueFromCard,
  updateCard,
} from "@/lib/server/board-service";
import { jsonError, parseJson, requireClientId } from "@/lib/server/http";

type UpdateCardBody = {
  title?: string;
  description?: string;
  column?: number;
  position?: number;
  color?: string;
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const body = await parseJson<UpdateCardBody>(request);
    if (!body) return jsonError("Invalid JSON body.");

    const existing = await findCard(cardId, clientId);
    if (!existing) return jsonError("Not found.", 404);

    const ok = await updateCard(cardId, clientId, {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.column !== undefined ? { column_id: body.column } : {}),
      ...(body.position !== undefined ? { position: body.position } : {}),
      ...(body.color !== undefined ? { color: body.color } : {}),
    });
    if (!ok) return jsonError("Not found.", 404);

    const updated = await findCard(cardId, clientId);
    if (updated) await syncIssueFromCard(updated, clientId);

    const payload = await getCardPayload(cardId, clientId);
    if (!payload) return jsonError("Not found.", 404);
    return Response.json(payload);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const ok = await deleteCard(cardId, clientId);
    if (!ok) return jsonError("Not found.", 404);

    return new Response(null, { status: 204 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
