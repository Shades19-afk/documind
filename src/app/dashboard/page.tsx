"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CircleAlert,
  CheckCircle2,
  Loader2,
  Plus,
  Library,
  Layers,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shelf, Latest } from "@/components/shelf";
import { Artwork } from "@/components/artwork";
import { useAuth } from "@/lib/auth/context";
import { Workspace } from "@/components/workspace";
import { MAX_PDF_SIZE_BYTES } from "@/lib/processing/validators";
import { useToast } from "@/components/ui/toast";

import { getFriendlyGenerationMessage } from "@/lib/ai/errors";
import {
  formatBytes,
  getDocumentDetails,
  getDocumentStatus,
  getUserDocuments,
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
}

export default function DashboardPage() {
  const { pushToast } = useToast();
  const [pending, select] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [uploadMessage, setUploadMessage] = useState(
    "Drop a PDF here or browse to add new documents to your workspace.",
  );
  const [isDragging, setIsDragging] = useState(false);
  const [activeUploads, setActiveUploads] = useState<UploadItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const latest = [...documents].sort(
    (a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt),
  )[0];
  const { user } = useAuth();
  const name =
    typeof user?.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name.trim()
      : "";

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const nextDocuments = await getUserDocuments();
        if (!mounted) {
          return;
        }

        setDocuments(nextDocuments);
        setErrorMessage(null);
      } catch (error) {
        if (!mounted) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load your documents.";
        setErrorMessage(message);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const pollDocumentStatus = async (documentId: string, uploadId: string) => {
    try {
      const status = await getDocumentStatus(documentId);

      if (status.status === "uploading" || status.status === "processing") {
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
        }, 1500);
        return;
      }

      if (status.status === "completed") {
        const details = await getDocumentDetails(documentId);

        setDocuments((current) => [
          details,
          ...current.filter((item) => item.id !== details.id),
        ]);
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
      setDocuments((current) =>
        current.map((item) =>
          item.id === documentId
            ? {
                ...item,
                status: "failed",
                errorMessage: failureMessage,
                updatedAt: status.updatedAt,
              }
            : item,
        ),
      );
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
      setErrorMessage("Please upload PDF files to continue.");
      setUploadMessage("Please upload PDF files to continue.");
      return;
    }

    setErrorMessage(null);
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
        const uploadResponse = await uploadPdf(file);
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

        setDocuments((current) => [
          draftDocument,
          ...current.filter((item) => item.id !== draftDocument.id),
        ]);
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
        setErrorMessage(message);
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
    setErrorMessage(
      valid.length === files.length
        ? null
        : "Some files were skipped. Choose PDF files up to 25 MB each.",
    );
  }
  return (
    <Workspace documents={documents} title="Dashboard">
      <div className="welcome">
        <div>
          <h1>Welcome back{name ? ", " + name : ""}</h1>
          <p>
            {loading
              ? "Loading your library…"
              : stats.needsReview
                ? "Some documents need your attention. Review them in My documents."
                : stats.total
                  ? "Pick up where you left off or add a new PDF."
                  : "Start with a PDF or explore the sample document."}
          </p>
        </div>
        <Artwork kind="books" />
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
            <Artwork kind="upload" />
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
              className="mt-3 bg-accent text-white"
              onClick={() => {
                select([]);
                void processFiles(pending);
              }}
            >
              Upload {pending.length} {pending.length === 1 ? "PDF" : "PDFs"}
            </Button>
          )}
          {errorMessage && (
            <p role="alert" className="text-destructive mt-4">
              {errorMessage}
            </p>
          )}
          <div role="status">
            {activeUploads.length > 0 && (
              <p className="mt-4">{uploadMessage}</p>
            )}
            {activeUploads.map((item) => (
              <div key={item.id} className="queue">
                {item.status === "completed" ? (
                  <CheckCircle2 />
                ) : item.status === "failed" ? (
                  <CircleAlert />
                ) : (
                  <Loader2 className="animate-spin" />
                )}
                <span>{item.fileName}</span>
                <span>{item.errorMessage || item.status}</span>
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
        {loading ? (
          <div className="animate-pulse bg-muted rounded-lg" />
        ) : (
          <Latest doc={latest} />
        )}
      </div>
      {!loading && (
        <div className="metrics">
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
            <Layers />
            {documents.reduce(
              (n, d) => n + (d.studyPackage?.flashcards?.length ?? 0),
              0,
            )}{" "}
            flashcards
          </span>
          <span>
            <CircleAlert />
            {stats.needsReview} to review
          </span>
        </div>
      )}
      {loading ? (
        <div className="animate-pulse h-32 bg-muted" />
      ) : (
        <Shelf docs={documents} recent />
      )}
      <p className="meta mt-5">
        {!loading && !errorMessage && "Secure syncing enabled · "}
        <Link href="/documents">Review uploads</Link>
      </p>
    </Workspace>
  );
}
