import {
  createCard,
  findColumn,
  getCardPayload,
} from "@/lib/server/board-service";
import { jsonError, parseJson } from "@/lib/server/http";

type CreateCardBody = {
  column?: number;
  title?: string;
  description?: string;
  color?: string;
};

export async function POST(request: Request) {
  try {
    const body = await parseJson<CreateCardBody>(request);
    const columnId = body?.column;
    const title = body?.title?.trim();

    if (!columnId || !title) {
      return jsonError("Column and title are required.");
    }

    const column = await findColumn(columnId);
    if (!column) return jsonError("Column not found.", 404);

    const card = await createCard({
      columnId,
      title,
      description: body?.description?.trim(),
      color: body?.color,
    });

    const payload = await getCardPayload(card.id);
    return Response.json(payload, { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
