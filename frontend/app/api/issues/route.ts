import { createIssue, findColumn, serializeIssue } from "@/lib/server/board-service";
import { VALID_PRIORITIES } from "@/lib/server/constants";
import { jsonError, jsonValidationError, parseJson, requireClientId } from "@/lib/server/http";

type CreateIssueBody = {
  title?: string;
  description?: string;
  priority?: string;
  column?: number;
};

function validateIssueInput(body: CreateIssueBody) {
  const errors: Record<string, string[]> = {};
  const title = body.title?.trim() ?? "";
  if (!title) errors.title = ["Title is required."];
  else if (title.length > 200) {
    errors.title = ["Title must be 200 characters or fewer."];
  }

  const priority = body.priority ?? "medium";
  if (!VALID_PRIORITIES.has(priority)) {
    errors.priority = [
      `Priority must be one of: ${[...VALID_PRIORITIES].sort().join(", ")}.`,
    ];
  }

  if (!body.column) errors.column = ["Column is required."];
  return errors;
}

export async function POST(request: Request) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const body = await parseJson<CreateIssueBody>(request);
    if (!body) return jsonError("Invalid JSON body.");

    const errors = validateIssueInput(body);
    if (Object.keys(errors).length > 0) return jsonValidationError(errors);

    const column = await findColumn(body.column!, clientId);
    if (!column) return jsonError("Column not found.", 404);

    const result = await createIssue(clientId, {
      title: body.title!.trim(),
      description: body.description?.trim(),
      priority: body.priority ?? "medium",
      columnId: body.column!,
    });

    if (!result?.column) return jsonError("Failed to create issue.", 500);
    return Response.json(
      serializeIssue(result.issue, result.column),
      { status: 201 }
    );
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
