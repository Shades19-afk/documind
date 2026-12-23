import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getDocumentStatuses,
  getUserDocuments,
  uploadPdf,
} from "@/lib/processing-client";

describe("uploadPdf", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reports actual upload bytes and returns the accepted document", async () => {
    const document = { id: "doc-1", status: "processing" };
    const progress = vi.fn();
    class UploadRequest {
      upload: { onprogress?: (event: { lengthComputable: boolean; loaded: number; total: number }) => void } = {};
      status = 200;
      statusText = "OK";
      responseText = JSON.stringify({ document });
      onload?: () => void;
      open = vi.fn();
      send() {
        this.upload.onprogress?.({ lengthComputable: true, loaded: 25, total: 100 });
        this.upload.onprogress?.({ lengthComputable: false, loaded: 50, total: 0 });
        this.upload.onprogress?.({ lengthComputable: true, loaded: 100, total: 100 });
        this.onload?.();
      }
    }
    vi.stubGlobal("XMLHttpRequest", UploadRequest);
    await expect(uploadPdf(new File(["pdf"], "sample.pdf"), progress)).resolves.toEqual(document);
    expect(progress.mock.calls).toEqual([[25], [100]]);
  });

  it("rejects a failed upload so the existing retry flow can run", async () => {
    class FailedUpload {
      upload = {};
      onerror?: () => void;
      open() {}
      send() { this.onerror?.(); }
    }
    vi.stubGlobal("XMLHttpRequest", FailedUpload);
    await expect(uploadPdf(new File(["pdf"], "sample.pdf"), vi.fn())).rejects.toThrow("Upload failed");
  });
});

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
