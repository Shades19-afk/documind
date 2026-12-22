import { NextRequest, NextResponse } from "next/server";
import { getStudyPackagesForUser } from "@/lib/database/documents";
import {
  getAuthenticatedUser,
  unauthorizedJsonResponse,
} from "@/lib/auth/server";

export async function GET(request: NextRequest) {
  const authenticated = await getAuthenticatedUser();

  if (!authenticated) {
    return unauthorizedJsonResponse();
  }

  const documentId = request.nextUrl.searchParams.get("id") ?? undefined;
  const studyPackages = await getStudyPackagesForUser(
    authenticated.user.id,
    documentId,
  );

  return NextResponse.json(
    { studyPackages },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
