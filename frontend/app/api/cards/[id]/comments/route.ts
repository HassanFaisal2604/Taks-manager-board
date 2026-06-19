import {
  createComment,
  findCard,
  listComments,
  serializeComment,
} from "@/lib/server/board-service";
import { jsonError, parseJson } from "@/lib/server/http";

type CreateCommentBody = { body?: string };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const card = await findCard(cardId);
    if (!card) return jsonError("Not found.", 404);

    const comments = await listComments(cardId);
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
    const { id } = await params;
    const cardId = Number(id);
    if (!Number.isFinite(cardId)) return jsonError("Invalid card id.", 404);

    const card = await findCard(cardId);
    if (!card) return jsonError("Not found.", 404);

    const body = await parseJson<CreateCommentBody>(request);
    const text = body?.body?.trim();
    if (!text) return jsonError("Body is required.");

    const comment = await createComment(cardId, text);
    return Response.json(serializeComment(comment), { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
