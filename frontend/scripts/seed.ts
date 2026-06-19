import { createSupabaseClient } from "../lib/supabase/client";
import { DEFAULT_COLUMNS } from "../lib/server/constants";

const clientId = process.env.CLIENT_ID;

async function main() {
  if (!clientId) {
    console.log(
      "No CLIENT_ID set. Boards are created automatically per browser on first visit."
    );
    console.log("Optional: CLIENT_ID=<uuid> npm run db:seed");
    return;
  }

  const supabase = createSupabaseClient();

  const { data: existing } = await supabase
    .from("board_board")
    .select("id")
    .eq("client_id", clientId)
    .maybeSingle();

  if (existing) {
    console.log("Board already exists for this client id, skipping seed.");
    return;
  }

  const { data: board, error: boardError } = await supabase
    .from("board_board")
    .insert({ title: "Task Feedback Board", client_id: clientId })
    .select("id, title")
    .single();

  if (boardError) throw boardError;

  for (let i = 0; i < DEFAULT_COLUMNS.length; i++) {
    const [title, color] = DEFAULT_COLUMNS[i];
    const { error } = await supabase.from("board_column").insert({
      board_id: board.id,
      title,
      color,
      position: i,
    });
    if (error) throw error;
  }

  console.log(`Created board "${board.title}" for client ${clientId}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
