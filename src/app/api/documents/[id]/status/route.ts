import { NextRequest, NextResponse } from "next/server";
import { getDocumentStatusForUser } from "@/lib/database/documents";
import { getAuthenticatedUser, unauthorizedJsonResponse } from "@/lib/auth/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authenticated = await getAuthenticatedUser();

  if (!authenticated) {
    return unauthorizedJsonResponse();
  }

  const { id } = await params;
  const status = await getDocumentStatusForUser(authenticated.user.id, id);

  if (!status) {
    return NextResponse.json(
      { error: "Document not found." },
      {
        status: 404,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }

  return NextResponse.json(status, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
