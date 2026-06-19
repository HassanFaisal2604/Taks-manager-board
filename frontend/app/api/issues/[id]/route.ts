import {
  createIssue,
  findColumn,
  findIssue,
  serializeIssue,
  updateIssue,
} from "@/lib/server/board-service";
import { VALID_PRIORITIES } from "@/lib/server/constants";
import { jsonError, jsonValidationError, parseJson, requireClientId } from "@/lib/server/http";

type IssueBody = {
  title?: string;
  description?: string;
  priority?: string;
  column?: number;
};

function validateIssueInput(body: IssueBody, partial = false) {
  const errors: Record<string, string[]> = {};

  if (!partial || body.title !== undefined) {
    const title = body.title?.trim() ?? "";
    if (!title) errors.title = ["Title is required."];
    else if (title.length > 200) {
      errors.title = ["Title must be 200 characters or fewer."];
    }
  }

  if (!partial || body.priority !== undefined) {
    const priority = body.priority ?? "medium";
    if (!VALID_PRIORITIES.has(priority)) {
      errors.priority = [
        `Priority must be one of: ${[...VALID_PRIORITIES].sort().join(", ")}.`,
      ];
    }
  }

  if (!partial || body.column !== undefined) {
    if (!body.column) errors.column = ["Column is required."];
  }

  return errors;
}

export async function POST(request: Request) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const body = await parseJson<IssueBody>(request);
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = requireClientId(request);
    if (clientId instanceof Response) return clientId;

    const { id } = await params;
    const issueId = Number(id);
    if (!Number.isFinite(issueId)) return jsonError("Invalid issue id.", 404);

    const body = await parseJson<IssueBody>(request);
    if (!body) return jsonError("Invalid JSON body.");

    const errors = validateIssueInput(body, true);
    if (Object.keys(errors).length > 0) return jsonValidationError(errors);

    const existing = await findIssue(issueId, clientId);
    if (!existing) return jsonError("Not found.", 404);

    if (body.column !== undefined) {
      const column = await findColumn(body.column, clientId);
      if (!column) return jsonError("Column not found.", 404);
    }

    const result = await updateIssue(issueId, clientId, {
      ...(body.title !== undefined ? { title: body.title.trim() } : {}),
      ...(body.description !== undefined
        ? { description: body.description.trim() }
        : {}),
      ...(body.priority !== undefined ? { priority: body.priority } : {}),
      ...(body.column !== undefined ? { column_id: body.column } : {}),
    });

    if (!result?.column) return jsonError("Not found.", 404);
    return Response.json(serializeIssue(result.issue, result.column));
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Server error.", 500);
  }
}
