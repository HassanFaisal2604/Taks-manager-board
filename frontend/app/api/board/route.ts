import { getBoardPayload } from "@/lib/server/board-service";
import { jsonError, requireClientId } from "@/lib/server/http";

export async function GET(request: Request) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const board = await getBoardPayload(clientId);
    if (!board) {
      return jsonError("Could not load board.", 500);
    }
    return Response.json(board);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
