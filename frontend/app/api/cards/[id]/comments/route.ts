import {
  createComment,
  listComments,
  serializeComment,
} from "@/lib/server/board-service";
import { jsonError, parseJson, requireClientId } from "@/lib/server/http";

type CreateCommentBody = { body?: string };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const comments = await listComments(cardId, clientId);
    if (!comments) return jsonError("Not found.", 404);

    return Response.json(comments.map(serializeComment));
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const body = await parseJson<CreateCommentBody>(request);
    const text = body?.body?.trim();
    if (!text) return jsonError("Body is required.");

    const comment = await createComment(cardId, clientId, text);
    if (!comment) return jsonError("Not found.", 404);

    return Response.json(serializeComment(comment), { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
