import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getDocumentStatuses,
  getUserDocuments,
} from "@/lib/processing-client";

describe("getUserDocuments", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe("getDocumentStatuses", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it("requests a user-scoped status batch and returns its documents", async () => {
      const documents = [
        {
          documentId: "doc-1",
          status: "processing",
          attempts: 1,
          pageCount: 2,
          chunkCount: 0,
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ];
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ documents }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
      vi.stubGlobal("fetch", fetchMock);

      await expect(getDocumentStatuses(["doc-1"])).resolves.toEqual(documents);
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/documents/status",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ documentIds: ["doc-1"] }),
          cache: "no-store",
        }),
      );
    });

    it("avoids a request when there are no active documents", async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);

      await expect(getDocumentStatuses([])).resolves.toEqual([]);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  it("reports a useful error when the library request stalls", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          }),
      ),
    );

    const pending = getUserDocuments();
    const expectation = expect(pending).rejects.toThrow(
      "Loading your documents took too long. Please try again.",
    );

    await vi.advanceTimersByTimeAsync(12_000);
    await expectation;
  });
});
