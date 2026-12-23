import { Button } from "@/components/ui/button";
import { useState, type CSSProperties } from "react";
import { ProcessingArt } from "@/components/living-library";
import { ReadingMenu, useReadingPreferences } from "./reading-preferences";
import dynamic from "next/dynamic";
import { useToast } from "@/components/ui/toast";
const StudyOutput = dynamic(() => import("./study-output"), {
  loading: () => <p role="status">Opening document…</p>,
});
import { getFriendlyGenerationMessage } from "@/lib/ai/errors";
import { CachedDocument } from "@/lib/processing-cache";
import {
  exportStudyPackage,
  formatBytes,
  formatDate,
  ProcessedDocument,
} from "@/lib/processing-client";

function statusClasses(status: CachedDocument["status"]) {
  switch (status) {
    case "completed":
      return "bg-chart-2/15 text-chart-2 border-chart-2/40";
    case "failed":
      return "bg-destructive/10 text-destructive border-destructive/40";
    case "processing":
      return "bg-chart-3/15 text-chart-3 border-chart-3/40";
    default:
      return "bg-chart-4/15 text-chart-4 border-chart-4/40";
  }
}

function generationClasses(
  status: NonNullable<ProcessedDocument["generationStatus"]>,
) {
  switch (status) {
    case "completed":
      return "bg-chart-2/15 text-chart-2 border-chart-2/40";
    case "quota_exceeded":
      return "bg-chart-4/15 text-chart-4 border-chart-4/40";
    case "retry_pending":
      return "bg-chart-3/15 text-chart-3 border-chart-3/40";
    case "generation_failed":
      return "bg-destructive/10 text-destructive border-destructive/40";
    case "generating":
      return "bg-chart-3/15 text-chart-3 border-chart-3/40";
    default:
      return "bg-secondary text-secondary-foreground border-border";
  }
}

function statusLabel(status: CachedDocument["status"]) {
  return status === "uploading"
    ? "Uploading"
    : status === "processing"
      ? "Processing"
      : status === "completed"
        ? "Ready"
        : "Needs retry";
}

function generationLabel(
  status: NonNullable<ProcessedDocument["generationStatus"]>,
) {
  switch (status) {
    case "completed":
      return "Study package ready";
    case "generating":
      return "Generating study material";
    case "quota_exceeded":
      return "Quota exhausted";
    case "retry_pending":
      return "Retry pending";
    case "generation_failed":
      return "Generation needs attention";
    default:
      return "Awaiting study generation";
  }
}

interface DocumentCardProps {
  document: CachedDocument;
  onRetry?: () => void;
  onGenerateStudy?: () => void;
  isGenerating?: boolean;
  onExport?: (
    document: ProcessedDocument,
    format?: "markdown" | "text" | "json" | "pdf",
  ) => void;
}

export function DocumentCard({
  document,
  onRetry,
  onGenerateStudy,
  isGenerating = false,
  onExport = exportStudyPackage,
}: DocumentCardProps) {
  const studyPackage = document.studyPackage;
  const generationStatus =
    document.generationStatus ?? (studyPackage ? "completed" : "idle");
  const isGeneratingStudy = isGenerating || generationStatus === "generating";

  const keyPoints = studyPackage?.keyPoints ?? document.keyPoints ?? [];
  const summary =
    studyPackage?.summary ||
    document.summary ||
    "Your document is being prepared for AI summaries, study notes, and flashcards.";
  const overview = studyPackage?.overview || document.overview || summary;
  const safeGenerationMessage = document.generationErrorMessage
    ? getFriendlyGenerationMessage(document.generationErrorMessage)
    : undefined;

  const { pushToast } = useToast();
  const [format, setFormat] = useState<"markdown" | "text" | "json">(
    "markdown",
  );
  const { preferences, update } = useReadingPreferences();
  const focus = preferences.focus === "on";
  const stage = document.status === "uploading" || document.status === "processing"
    ? document.status : isGeneratingStudy ? "generating" : null;
  return (
    <article
      className={focus ? "reader focused" : "reader"}
      data-reading-surface={preferences.surface}
      style={{ "--reading-size": preferences.size + "px", "--reading-spacing": preferences.spacing, "--reading-width": preferences.width + "px", "--reading-font": preferences.font === "serif" ? "var(--font-lora), Georgia, serif" : "var(--font-geist-sans), sans-serif" } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape") update("focus", "off");
      }}
    >
      <h1>{document.filename}</h1>
      <p className="meta">
        {document.mimeType} · {formatBytes(document.sizeBytes)} ·{" "}
        {document.pageCount} pages · {document.chunks.length} chunks · Uploaded{" "}
        {formatDate(document.uploadedAt)} · Updated{" "}
        {formatDate(document.updatedAt)}
      </p>
      <div className="tools" role="status">
        <span className={statusClasses(document.status)}>
          {statusLabel(document.status)}
        </span>
        <span className={generationClasses(generationStatus)}>
          {isGeneratingStudy
            ? "Generating study material…"
            : generationLabel(generationStatus)}
        </span>
      </div>
      {stage && <div className="processing-status" role="status"><ProcessingArt stage={stage} /><span>{stage === "generating" ? "Generating study materials" : statusLabel(document.status)}</span></div>}
      {document.errorMessage && <p role="alert">{document.errorMessage}</p>}
      {safeGenerationMessage && safeGenerationMessage !== document.errorMessage && <p role="alert">{safeGenerationMessage}</p>}
      <div className="tools reader-actions">
        <ReadingMenu preferences={preferences} update={update} />
        <Button
          variant="outline"
          aria-pressed={focus}
          onClick={() => update("focus", focus ? "off" : "on")}
        >
          {focus ? "Exit focus" : "Focus mode"}
        </Button>
        {document.status === "failed" && (
          <Button onClick={onRetry}>Retry processing</Button>
        )}
        <Button
          variant="outline"
          title="Generate study tools"
          onClick={onGenerateStudy}
          disabled={
            isGeneratingStudy ||
            document.status === "processing" ||
            document.status === "uploading"
          }
        >
          {isGeneratingStudy
            ? "Generating…"
            : generationStatus.includes("failed") ||
                generationStatus === "retry_pending" ||
                generationStatus === "quota_exceeded"
              ? "Retry generation"
              : studyPackage
                ? "Regenerate"
                : "Generate tools"}
        </Button>
        {studyPackage && (
          <>
            <select
              aria-label="Export format"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
            >
              <option value="markdown">Markdown</option>
              <option value="text">Plain text</option>
              <option value="json">JSON</option>
            </select>
            <Button
              disabled={isGeneratingStudy}
              onClick={() => {
                try {
                  onExport(document, format);
                  pushToast({ title: "Download started", variant: "success" });
                } catch {
                  pushToast({
                    title: "Export unavailable",
                    description: "Try another format or copy the text.",
                    variant: "error",
                  });
                }
              }}
            >
              Export
            </Button>
          </>
        )}
      </div>
      <StudyOutput doc={document} {...{ keyPoints, summary, overview }} />
    </article>
  );
}
