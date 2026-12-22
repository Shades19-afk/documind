import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, unauthorizedJsonResponse } from "@/lib/auth/server";
import { getDocumentStatusesForUser } from "@/lib/database/documents";

const MAX_DOCUMENT_IDS = 100;

export async function POST(request: NextRequest) {
  const authenticated = await getAuthenticatedUser();

  if (!authenticated) {
    return unauthorizedJsonResponse();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid status request." },
      { status: 400 },
    );
  }

  const documentIds =
    typeof body === "object" && body !== null && "documentIds" in body
      ? (body as { documentIds?: unknown }).documentIds
      : undefined;

  if (
    !Array.isArray(documentIds) ||
    documentIds.length > MAX_DOCUMENT_IDS ||
    documentIds.some(
      (documentId) =>
        typeof documentId !== "string" ||
        documentId.trim().length === 0 ||
        documentId.length > 128,
    )
  ) {
    return NextResponse.json(
      { error: "Invalid status request." },
      { status: 400 },
    );
  }

  const statuses = await getDocumentStatusesForUser(
    authenticated.user.id,
    Array.from(new Set(documentIds)),
  );

  return NextResponse.json(
    { documents: statuses },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
