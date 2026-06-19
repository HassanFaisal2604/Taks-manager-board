import { createSupabaseClient } from "../lib/supabase/client";

const COLUMNS = [
  ["Backlog", "#5e6ad2"],
  ["In Progress", "#828fff"],
  ["Review", "#7a7fad"],
  ["Done", "#27a644"],
] as const;

async function main() {
  const supabase = createSupabaseClient();

  const { data: existing, error: checkError } = await supabase
    .from("board_board")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (checkError?.code === "PGRST205") {
    console.error(`
Tables not found in Supabase. Run the schema SQL first:

  1. Open https://supabase.com/dashboard/project/mifuqxepkgssfpyxdixl/sql/new
  2. Paste the contents of supabase/migrations/0001_board_schema.sql
  3. Click Run
  4. Re-run: npm run db:seed
`);
    process.exit(1);
  }
  if (checkError) throw checkError;

  if (existing) {
    console.log("Board already exists, skipping seed.");
    return;
  }

  const { data: board, error: boardError } = await supabase
    .from("board_board")
    .insert({ title: "Task Feedback Board" })
    .select("id, title")
    .single();

  if (boardError) throw boardError;

  for (let i = 0; i < COLUMNS.length; i++) {
    const [title, color] = COLUMNS[i];
    const { error } = await supabase.from("board_column").insert({
      board_id: board.id,
      title,
      color,
      position: i,
    });
    if (error) throw error;
  }

  console.log(`Created board "${board.title}" with ${COLUMNS.length} columns.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
