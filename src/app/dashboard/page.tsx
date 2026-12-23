"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CircleAlert,
  CheckCircle2,
  Plus,
  Library,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shelf, Latest } from "@/components/shelf";
import { DeskIllustration, ProcessingArt } from "@/components/living-library";
import { useAuth } from "@/lib/auth/context";
import { useReadingPosition } from "@/components/processing/reading-position";
import { MAX_PDF_SIZE_BYTES } from "@/lib/processing/validators";
import { useToast } from "@/components/ui/toast";
import {
  getCachedDocument,
  updateCachedDocument,
  useDocumentQuery,
} from "@/lib/document-query";

import { getFriendlyGenerationMessage } from "@/lib/ai/errors";
import {
  formatBytes,
  getDocumentStatus,
  ProcessedDocument,
  uploadPdf,
} from "@/lib/processing-client";

interface UploadItem {
  id: string;
  fileName: string;
  documentId?: string;
  retryFile?: File;
  status: "uploading" | "processing" | "completed" | "failed";
  errorMessage?: string;
  progress?: number;
}

const STATUS_POLL_INTERVAL_MS = 5_000;
function subscribeGreeting(update: () => void) {
  const interval = window.setInterval(update, 60_000);
  return () => window.clearInterval(interval);
}
function localGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  const { pushToast } = useToast();
  const { user } = useAuth();
  const {
    documents,
    documentsLoaded,
    isLoading,
    isRefreshing,
    error: loadError,
    refresh,
    loadDetails,
  } = useDocumentQuery(user?.id ?? null);
  const [pending, select] = useState<File[]>([]);
  const [uploadMessage, setUploadMessage] = useState(
    "Drop a PDF here or browse to add new documents to your workspace.",
  );
  const [isDragging, setIsDragging] = useState(false);
  const [activeUploads, setActiveUploads] = useState<UploadItem[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mounted = useRef(true);

  const stats = useMemo(
    () => ({
      total: documents.length,
      ready: documents.filter((document) => document.status === "completed")
        .length,
      processing: documents.filter(
        (document) =>
          document.status === "uploading" || document.status === "processing",
      ).length,
      needsReview: documents.filter((document) => document.status === "failed")
        .length,
    }),
    [documents],
  );

  const readingPosition = useReadingPosition(user?.id);
  const latest = documents.find((document) => document.id === readingPosition?.documentId) ?? documents[0];
  const displayName = user?.user_metadata?.display_name ?? user?.user_metadata?.full_name ?? user?.user_metadata?.name;
  const name = typeof displayName === "string" ? displayName.trim().split(/\s+/)[0] : "";
  const greeting = useSyncExternalStore(subscribeGreeting, localGreeting, () => "Welcome back");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const pollDocumentStatus = async (documentId: string, uploadId: string) => {
    if (!mounted.current) return;
    try {
      const status = await getDocumentStatus(documentId);

      if (status.status === "uploading" || status.status === "processing") {
        const document = user
          ? getCachedDocument(user.id, documentId)
          : undefined;
        if (user && document) {
          updateCachedDocument(user.id, {
            ...document,
            status: status.status,
            updatedAt: status.updatedAt,
          });
        }
        setActiveUploads((current) =>
          current.map((item) =>
            item.id === uploadId
              ? {
                  ...item,
                  status: status.status,
                }
              : item,
          ),
        );

        window.setTimeout(() => {
          void pollDocumentStatus(documentId, uploadId);
        }, STATUS_POLL_INTERVAL_MS);
        return;
      }

      if (status.status === "completed") {
        const details = await loadDetails(documentId, true);
        if (!details) {
          throw new Error("Unable to load the completed document.");
        }
        setActiveUploads((current) =>
          current.map((item) =>
            item.id === uploadId
              ? {
                  ...item,
                  status: "completed",
                }
              : item,
          ),
        );

        if (details.generationErrorMessage) {
          pushToast({
            title: "Study generation needs attention",
            description: getFriendlyGenerationMessage(
              details.generationErrorMessage,
            ),
            variant:
              details.generationStatus === "quota_exceeded" ||
              details.generationStatus === "retry_pending"
                ? "info"
                : "error",
          });
        } else {
          pushToast({
            title: "Document ready",
            description: `${details.filename} has been processed and is ready for review.`,
            variant: "success",
          });
        }
        return;
      }

      const failureMessage =
        status.errorMessage ||
        "Processing failed. Please retry from the library.";
      const document = user
        ? getCachedDocument(user.id, documentId)
        : undefined;
      if (user && document) {
        updateCachedDocument(user.id, {
          ...document,
          status: "failed",
          errorMessage: failureMessage,
          updatedAt: status.updatedAt,
        });
      }
      setActiveUploads((current) =>
        current.map((item) =>
          item.id === uploadId
            ? {
                ...item,
                status: "failed",
                errorMessage: failureMessage,
              }
            : item,
        ),
      );
      pushToast({
        title: "Processing failed",
        description: failureMessage,
        variant: "error",
      });
    } catch (error) {
      if (!mounted.current) return;
      const message =
        error instanceof Error
          ? error.message
          : "Unable to refresh processing status.";
      setActiveUploads((current) =>
        current.map((item) =>
          item.id === uploadId
            ? {
                ...item,
                status: "failed",
                errorMessage: message,
              }
            : item,
        ),
      );
      pushToast({
        title: "Status check failed",
        description: message,
        variant: "error",
      });
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    const pdfFiles = Array.from(files).filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf"),
    );

    if (pdfFiles.length === 0) {
      setUploadError("Please upload PDF files to continue.");
      setUploadMessage("Please upload PDF files to continue.");
      return;
    }

    setUploadError(null);
    setUploadMessage(
      `Uploading ${pdfFiles.length} document${pdfFiles.length > 1 ? "s" : ""}...`,
    );

    for (const file of pdfFiles) {
      const uploadId = `${file.name}-${Math.random().toString(36).slice(2, 8)}`;

      setActiveUploads((current) => [
        {
          id: uploadId,
          fileName: file.name,
          status: "uploading",
        },
        ...current,
      ]);

      try {
        const uploadResponse = await uploadPdf(file, (progress) => {
          setActiveUploads((items) => items.map((item) =>
            item.id === uploadId ? { ...item, progress } : item));
        });
        const draftDocument: ProcessedDocument = {
          id: uploadResponse.id,
          filename: uploadResponse.filename,
          mimeType: uploadResponse.mimeType,
          sizeBytes: uploadResponse.sizeBytes,
          status: "processing",
          pageCount: uploadResponse.pageCount,
          chunks: [],
          summary:
            "Your PDF is processing. DocuMind will generate the summary, study notes, and flashcards once extraction completes.",
          uploadedAt: uploadResponse.uploadedAt || new Date().toISOString(),
          updatedAt: uploadResponse.updatedAt || new Date().toISOString(),
          generationStatus: "idle",
        };

        if (user) updateCachedDocument(user.id, draftDocument);
        setActiveUploads((current) =>
          current.map((item) =>
            item.id === uploadId
              ? {
                  ...item,
                  documentId: draftDocument.id,
                  status: "processing",
                }
              : item,
          ),
        );

        pushToast({
          title: "Upload accepted",
          description: `${file.name} is now processing in the background.`,
          variant: "info",
        });

        void pollDocumentStatus(draftDocument.id, uploadId);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Upload failed.";
        setUploadError(message);
        setActiveUploads((current) =>
          current.map((item) =>
            item.id === uploadId
              ? {
                  ...item,
                  status: "failed",
                  retryFile: file,
                  errorMessage: message,
                }
              : item,
          ),
        );
        pushToast({
          title: "Upload failed",
          description: message,
          variant: "error",
        });
      }
    }

    setUploadMessage("Check the status of each file below.");
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    stage(event.dataTransfer.files);
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!event.target.files) {
      return;
    }

    stage(event.target.files);
    event.target.value = "";
  };

  function stage(files: FileList) {
    if (!files.length) return;
    const valid = Array.from(files).filter(
      (file) =>
        (file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")) &&
        file.size <= MAX_PDF_SIZE_BYTES,
    );
    if (valid.length) select(valid);
    setUploadError(
      valid.length === files.length
        ? null
        : "Some files were skipped. Choose PDF files up to 25 MB each.",
    );
  }
  return (
    <>
      <div className="welcome">
        <div>
          <h1>{greeting}{name ? ", " + name : ""}</h1>
          <p>
            {isLoading
              ? "Loading your library…"
              : stats.needsReview
                ? "Some documents need your attention. Review them in My Library."
                : stats.total
                  ? "Pick up where you left off or add a new PDF."
                  : "Start with a PDF or explore the sample document."}
          </p>
        </div>
        <DeskIllustration />
      </div>
      <div className="launch">
        <div>
          <section
            id="upload-center"
            className={isDragging ? "drop dragging" : "drop"}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <ProcessingArt stage="uploading" />
            <div>
              <h2>Drop PDFs here</h2>
              <p>Up to 25 MB each · Multiple files supported</p>
            </div>
            <input
              type="file"
              accept="application/pdf,.pdf"
              multiple
              hidden
              ref={fileInputRef}
              onChange={handleFileSelect}
            />
            <Button onClick={() => fileInputRef.current?.click()}>
              <Plus />
              {pending.length ? "Replace files" : "Choose files"}
            </Button>
          </section>
          {pending.map((file, i) => (
            <div className="queue" key={i}>
              <span>
                {file.name} · {formatBytes(file.size)}
              </span>
              <Button
                variant="ghost"
                aria-label={"Remove " + file.name}
                onClick={() => select(pending.filter((_, j) => j !== i))}
              >
                Remove
              </Button>
            </div>
          ))}
          {pending.length > 0 && (
            <Button
              className="mt-3 bg-accent text-accent-foreground"
              onClick={() => {
                select([]);
                void processFiles(pending);
              }}
            >
              Upload {pending.length} {pending.length === 1 ? "PDF" : "PDFs"}
            </Button>
          )}
          {uploadError && (
            <p role="alert" className="text-destructive mt-4">
              {uploadError}
            </p>
          )}
          <div role="status">
            {activeUploads.length > 0 && (
              <div className="upload-queue-heading">
                <p>{uploadMessage}</p>
                <Link href="/documents?tab=all">Review uploads</Link>
              </div>
            )}
            {activeUploads.map((item) => (
              <div key={item.id} className="queue" data-state={item.status}>
                {item.status === "completed" ? (
                  <CheckCircle2 />
                ) : item.status === "failed" ? (
                  <CircleAlert />
                ) : (
                  <ProcessingArt stage={item.status} />
                )}
                <span>{item.fileName}</span>
                <span>{item.errorMessage || item.status}</span>
                {item.status === "uploading" && <progress aria-label={`Uploading ${item.fileName}`} max={100} value={item.progress} />}
                {item.retryFile ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!item.retryFile) return;
                      setActiveUploads((items) =>
                        items.filter((i) => i.id !== item.id),
                      );
                      void processFiles([item.retryFile]);
                    }}
                  >
                    Retry upload
                  </Button>
                ) : (
                  item.documentId && (
                    <Link
                      href={{
                        pathname: "/documents",
                        query: { id: item.documentId },
                      }}
                    >
                      Review
                    </Link>
                  )
                )}
              </div>
            ))}
          </div>
        </div>
        <Latest doc={latest} loading={isLoading} progress={latest?.id === readingPosition?.documentId ? readingPosition?.percent : undefined} />
      </div>
      <div className="metrics" aria-label="Workspace statistics">
        {documentsLoaded ? (
          <>
            <span>
              <Library />
              {stats.total} {stats.total === 1 ? "document" : "documents"}
            </span>
            <span>
              <CheckCircle2 />
              {stats.ready} ready
            </span>
            <span>
              <Clock />
              {stats.processing} processing
            </span>
            <span>
              <CircleAlert />
              {stats.needsReview} to review
            </span>
          </>
        ) : loadError ? (
          <span className="metric-loading" role="status">
            Statistics unavailable
          </span>
        ) : (
          <span className="metric-loading" role="status">
            Loading workspace statistics…
          </span>
        )}
      </div>
      <Shelf
        docs={documents}
        recent
        loading={isLoading && !documentsLoaded}
        refreshing={isRefreshing}
        errorMessage={loadError}
        onRetry={() => void refresh()}
      />
    </>
  );
}
