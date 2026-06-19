import { getBoardPayload } from "@/lib/server/board-service";
import { jsonError } from "@/lib/server/http";

export async function GET() {
  try {
    const board = await getBoardPayload();
    if (!board) {
      return jsonError(
        "No board found. Run the SQL in supabase/migrations and npm run db:seed.",
        404
      );
    }
    return Response.json(board);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
