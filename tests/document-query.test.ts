import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearDocumentQueryCache,
  getCachedDocument,
  loadUserStudyPackages,
  loadUserDocuments,
} from "@/lib/document-query";

function documentResponse(id: string) {
  return new Response(
    JSON.stringify({
      documents: [
        {
          id,
          filename: `${id}.pdf`,
          mimeType: "application/pdf",
          sizeBytes: 120,
          status: "completed",
          pageCount: 1,
          chunks: [],
          uploadedAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          summary: "",
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

describe("user-scoped document cache", () => {
  afterEach(() => {
    clearDocumentQueryCache();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("deduplicates concurrent requests for the same user", async () => {
    let resolveResponse!: (response: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const first = loadUserDocuments("user-a");
    const second = loadUserDocuments("user-a");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveResponse(documentResponse("doc-a"));
    await Promise.all([first, second]);
    await loadUserDocuments("user-a");

    expect(getCachedDocument("user-a", "doc-a")?.filename).toBe("doc-a.pdf");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps document collections isolated and clears them on account changes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(documentResponse("doc-a"))
      .mockResolvedValueOnce(documentResponse("doc-b"));
    vi.stubGlobal("fetch", fetchMock);

    await Promise.all([
      loadUserDocuments("user-a"),
      loadUserDocuments("user-b"),
    ]);

    expect(getCachedDocument("user-a", "doc-a")?.filename).toBe("doc-a.pdf");
    expect(getCachedDocument("user-b", "doc-a")).toBeUndefined();
    expect(getCachedDocument("user-b", "doc-b")?.filename).toBe("doc-b.pdf");

    clearDocumentQueryCache();
    expect(getCachedDocument("user-a", "doc-a")).toBeUndefined();
    expect(getCachedDocument("user-b", "doc-b")).toBeUndefined();
  });

  it("reuses cached documents until the freshness window expires", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(documentResponse("doc-a"))
      .mockResolvedValueOnce(documentResponse("doc-a"));
    vi.stubGlobal("fetch", fetchMock);

    await loadUserDocuments("user-a");
    vi.setSystemTime(new Date("2026-01-01T00:01:30.000Z"));
    await loadUserDocuments("user-a");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date("2026-01-01T00:02:01.000Z"));
    await loadUserDocuments("user-a");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reports study package failures instead of treating them as successful loads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ error: "AI generation temporarily unavailable" }),
          { status: 503, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(
      loadUserStudyPackages("user-a", undefined, true),
    ).resolves.toEqual({
      ok: false,
      error: "AI generation temporarily unavailable",
    });
  });
});
