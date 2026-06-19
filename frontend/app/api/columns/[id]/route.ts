import { updateColumn } from "@/lib/server/board-service";
import { jsonError, parseJson, requireClientId } from "@/lib/server/http";

type UpdateColumnBody = {
  title?: string;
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
    const columnId = Number(id);
    if (!Number.isFinite(columnId)) {
      return jsonError("Invalid column id.", 404);
    }

    const body = await parseJson<UpdateColumnBody>(request);
    if (!body) return jsonError("Invalid JSON body.");

    const column = await updateColumn(columnId, clientId, {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.position !== undefined ? { position: body.position } : {}),
      ...(body.color !== undefined ? { color: body.color } : {}),
    });
    if (!column) return jsonError("Not found.", 404);

    return Response.json(column);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
