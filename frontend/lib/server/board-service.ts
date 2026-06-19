import { createSupabaseClient } from "@/lib/supabase/client";
import { PRIORITY_COLORS } from "@/lib/server/constants";

type DbBoard = { id: number; title: string; created_at: string };
type DbColumn = {
  id: number;
  board_id: number;
  title: string;
  position: number;
  color: string;
};
type DbCard = {
  id: number;
  column_id: number;
  title: string;
  description: string;
  position: number;
  color: string;
  created_at: string;
  updated_at: string;
};
type DbIssue = {
  id: number;
  title: string;
  description: string;
  priority: string;
  column_id: number;
  card_id: number | null;
  created_at: string;
  updated_at: string;
};
type DbComment = { id: number; body: string; created_at: string; card_id: number };

type DbCardNested = DbCard & {
  board_issue?: DbIssue | DbIssue[] | null;
  board_comment?: { id: number }[];
};

type DbColumnNested = DbColumn & {
  board_card?: DbCardNested[];
};

type DbBoardNested = DbBoard & {
  board_column?: DbColumnNested[];
};

function supabase() {
  return createSupabaseClient();
}

function first<T>(value: T | T[] | null | undefined): T | null {
  if (value == null) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function boardPrefix(board: DbBoard): string {
  const parts = board.title.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TFB";
  const prefix = parts
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return prefix.slice(0, 3) || "TFB";
}

export function serializeComment(comment: Pick<DbComment, "id" | "body" | "created_at">) {
  return {
    id: comment.id,
    body: comment.body,
    created_at: comment.created_at,
  };
}

export function serializeCard(
  card: DbCardNested,
  column: DbColumn,
  board: DbBoard
) {
  const issue = first(card.board_issue);
  const commentCount = card.board_comment?.length ?? 0;

  return {
    id: card.id,
    column: card.column_id,
    title: card.title,
    description: card.description,
    position: card.position,
    color: card.color,
    created_at: card.created_at,
    updated_at: issue?.updated_at ?? card.updated_at,
    comment_count: commentCount,
    issue_id: issue?.id ?? null,
    issue_key: issue ? `${boardPrefix(board)}-${issue.id}` : null,
    priority: issue?.priority ?? null,
    column_title: column.title,
    board_title: board.title,
  };
}

export function serializeColumn(
  column: DbColumnNested,
  board: DbBoard
) {
  const cards = [...(column.board_card ?? [])].sort(
    (a, b) => a.position - b.position
  );
  return {
    id: column.id,
    board: column.board_id,
    title: column.title,
    position: column.position,
    color: column.color,
    cards: cards.map((card) => serializeCard(card, column, board)),
  };
}

export function serializeBoard(board: DbBoardNested) {
  const columns = [...(board.board_column ?? [])].sort(
    (a, b) => a.position - b.position
  );
  return {
    id: board.id,
    title: board.title,
    created_at: board.created_at,
    columns: columns.map((col) => serializeColumn(col, board)),
  };
}

export function serializeIssue(
  issue: DbIssue,
  column: Pick<DbColumn, "title">
) {
  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    priority: issue.priority,
    column: issue.column_id,
    column_title: column.title,
    created_at: issue.created_at,
    updated_at: issue.updated_at,
    card_id: issue.card_id,
  };
}

const boardSelect = `
  id, title, created_at,
  board_column (
    id, board_id, title, position, color,
    board_card (
      id, column_id, title, description, position, color, created_at, updated_at,
      board_issue (id, title, description, priority, column_id, card_id, created_at, updated_at),
      board_comment (id)
    )
  )
`;

export async function getBoardPayload() {
  const { data, error } = await supabase()
    .from("board_board")
    .select(boardSelect)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return serializeBoard(data as DbBoardNested);
}

export async function getCardPayload(cardId: number) {
  const { data: card, error } = await supabase()
    .from("board_card")
    .select(
      `id, column_id, title, description, position, color, created_at, updated_at,
       board_issue (id, title, description, priority, column_id, card_id, created_at, updated_at),
       board_comment (id),
       board_column!inner (id, board_id, title, position, color, board_board!inner (id, title, created_at))`
    )
    .eq("id", cardId)
    .maybeSingle();

  if (error) throw error;
  if (!card) return null;

  const row = card as unknown as {
    board_column?: (DbColumn & { board_board?: DbBoard | DbBoard[] }) | (DbColumn & {
      board_board?: DbBoard | DbBoard[];
    })[];
  };
  const column = first(row.board_column);
  const board = first(column?.board_board);
  if (!column || !board) return null;

  return serializeCard(card as DbCardNested, column, board);
}

export async function nextCardPosition(columnId: number): Promise<number> {
  const { data, error } = await supabase()
    .from("board_card")
    .select("position")
    .eq("column_id", columnId)
    .order("position", { ascending: false })
    .limit(1);

  if (error) throw error;
  const maxPos = data?.[0]?.position;
  return maxPos === undefined ? 0 : maxPos + 1;
}

export async function nextColumnPosition(boardId: number): Promise<number> {
  const { data, error } = await supabase()
    .from("board_column")
    .select("position")
    .eq("board_id", boardId)
    .order("position", { ascending: false })
    .limit(1);

  if (error) throw error;
  const maxPos = data?.[0]?.position;
  return maxPos === undefined ? 0 : maxPos + 1;
}

export async function findColumn(columnId: number) {
  const { data, error } = await supabase()
    .from("board_column")
    .select("*")
    .eq("id", columnId)
    .maybeSingle();

  if (error) throw error;
  return data as DbColumn | null;
}

export async function findCard(cardId: number) {
  const { data, error } = await supabase()
    .from("board_card")
    .select("*")
    .eq("id", cardId)
    .maybeSingle();

  if (error) throw error;
  return data as DbCard | null;
}

export async function findIssue(issueId: number) {
  const { data, error } = await supabase()
    .from("board_issue")
    .select("*, board_column (title)")
    .eq("id", issueId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  const column = first((data as DbIssue & { board_column?: DbColumn | DbColumn[] }).board_column);
  return { issue: data as DbIssue, column };
}

export async function createCard(input: {
  columnId: number;
  title: string;
  description?: string;
  color?: string;
}) {
  const position = await nextCardPosition(input.columnId);
  const { data, error } = await supabase()
    .from("board_card")
    .insert({
      column_id: input.columnId,
      title: input.title,
      description: input.description ?? "",
      color: input.color ?? "",
      position,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data as DbCard;
}

export async function updateCard(
  cardId: number,
  patch: Partial<Pick<DbCard, "title" | "description" | "position" | "color">> & {
    column_id?: number;
  }
) {
  const { error } = await supabase()
    .from("board_card")
    .update(patch)
    .eq("id", cardId);

  if (error) throw error;
}

export async function deleteCard(cardId: number) {
  const { error } = await supabase()
    .from("board_card")
    .delete()
    .eq("id", cardId);

  if (error) throw error;
}

export async function getOrCreateBoard() {
  const { data: existing, error: findError } = await supabase()
    .from("board_board")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (findError) throw findError;
  if (existing) return existing as DbBoard;

  const { data, error } = await supabase()
    .from("board_board")
    .insert({ title: "Task Feedback Board" })
    .select("*")
    .single();

  if (error) throw error;
  return data as DbBoard;
}

export async function createColumn(input: {
  title: string;
  color?: string;
}) {
  const board = await getOrCreateBoard();
  const position = await nextColumnPosition(board.id);
  const { data, error } = await supabase()
    .from("board_column")
    .insert({
      board_id: board.id,
      title: input.title,
      position,
      color: input.color ?? "#5e6ad2",
    })
    .select(
      `id, board_id, title, position, color,
       board_card (
         id, column_id, title, description, position, color, created_at, updated_at,
         board_issue (id, title, description, priority, column_id, card_id, created_at, updated_at),
         board_comment (id)
       )`
    )
    .single();

  if (error) throw error;
  return serializeColumn(data as DbColumnNested, board);
}

export async function updateColumn(
  columnId: number,
  patch: Partial<Pick<DbColumn, "title" | "position" | "color">>
) {
  const { data: board, error: boardError } = await supabase()
    .from("board_board")
    .select("id, title, created_at")
    .limit(1)
    .single();

  if (boardError) throw boardError;

  const { data, error } = await supabase()
    .from("board_column")
    .update(patch)
    .eq("id", columnId)
    .select(
      `id, board_id, title, position, color,
       board_card (
         id, column_id, title, description, position, color, created_at, updated_at,
         board_issue (id, title, description, priority, column_id, card_id, created_at, updated_at),
         board_comment (id)
       )`
    )
    .single();

  if (error) throw error;
  return serializeColumn(data as DbColumnNested, board as DbBoard);
}

export async function createIssue(input: {
  title: string;
  description?: string;
  priority: string;
  columnId: number;
}) {
  const { data: issue, error } = await supabase()
    .from("board_issue")
    .insert({
      title: input.title,
      description: input.description ?? "",
      priority: input.priority,
      column_id: input.columnId,
    })
    .select("*, board_column (title)")
    .single();

  if (error) throw error;
  await createCardForIssue(issue as DbIssue);
  return findIssue(issue.id);
}

export async function updateIssue(
  issueId: number,
  patch: Partial<Pick<DbIssue, "title" | "description" | "priority" | "column_id">>
) {
  const { error } = await supabase()
    .from("board_issue")
    .update(patch)
    .eq("id", issueId);

  if (error) throw error;

  const found = await findIssue(issueId);
  if (!found) return null;

  await syncCardFromIssue(found.issue);
  return findIssue(issueId);
}

export async function createCardForIssue(issue: DbIssue) {
  const position = await nextCardPosition(issue.column_id);
  const { data: card, error: cardError } = await supabase()
    .from("board_card")
    .insert({
      column_id: issue.column_id,
      title: issue.title,
      description: issue.description,
      color: PRIORITY_COLORS[issue.priority] ?? "",
      position,
    })
    .select("*")
    .single();

  if (cardError) throw cardError;

  const { error: linkError } = await supabase()
    .from("board_issue")
    .update({ card_id: card.id })
    .eq("id", issue.id);

  if (linkError) throw linkError;
  return card as DbCard;
}

export async function syncCardFromIssue(issue: DbIssue) {
  if (!issue.card_id) {
    return createCardForIssue(issue);
  }

  const existing = await findCard(issue.card_id);
  const patch: Partial<DbCard> & { column_id?: number } = {
    title: issue.title,
    description: issue.description,
    color: PRIORITY_COLORS[issue.priority] ?? "",
    column_id: issue.column_id,
  };

  if (existing && existing.column_id !== issue.column_id) {
    patch.position = await nextCardPosition(issue.column_id);
  }

  const { error } = await supabase()
    .from("board_card")
    .update(patch)
    .eq("id", issue.card_id);

  if (error) throw error;
}

export async function syncIssueFromCard(card: DbCard) {
  const { data: issue, error: findError } = await supabase()
    .from("board_issue")
    .select("*")
    .eq("card_id", card.id)
    .maybeSingle();

  if (findError) throw findError;
  if (!issue) return null;

  const { error } = await supabase()
    .from("board_issue")
    .update({
      title: card.title,
      description: card.description,
      column_id: card.column_id,
    })
    .eq("id", issue.id);

  if (error) throw error;
  return issue as DbIssue;
}

export async function listComments(cardId: number) {
  const { data, error } = await supabase()
    .from("board_comment")
    .select("*")
    .eq("card_id", cardId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as DbComment[];
}

export async function createComment(cardId: number, body: string) {
  const { data, error } = await supabase()
    .from("board_comment")
    .insert({ card_id: cardId, body })
    .select("*")
    .single();

  if (error) throw error;
  return data as DbComment;
}
