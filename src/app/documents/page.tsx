"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Shelf } from "@/components/shelf";
import { Button } from "@/components/ui/button";
import { DocumentCard } from "@/components/processing/document-card";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/auth/context";
import {
  getCachedStudyPackage,
  updateCachedDocument,
  useDocumentQuery,
} from "@/lib/document-query";
import {
  exportStudyPackage,
  getDocumentStatuses,
  retryProcessing,
  type ProcessedDocument,
} from "@/lib/processing-client";

type LibraryTab = "all" | "summaries" | "notes" | "flashcards";

const TABS: LibraryTab[] = ["all", "summaries", "notes", "flashcards"];

function LibrarySkeleton() {
  return (
    <Shelf
      docs={[]}
      loading
      tab="all"
      initial=""
    />
  );
}

function requireStudyGeneration(document: ProcessedDocument | undefined) {
  if (!document) {
    throw new Error("Unable to refresh this document.");
  }

  const generationStatus =
    document.generationStatus ?? document.studyPackage?.metadata?.failureState;
  if (generationStatus === "completed") {
    return;
  }

  throw new Error(
    document.generationErrorMessage ??
      document.studyPackage?.metadata?.errorMessage ??
      "AI generation did not complete. Please retry.",
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<LibrarySkeleton />}>
      <Library />
    </Suspense>
  );
}

function Library() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const {
    documents,
    documentsLoaded,
    isLoading,
    isRefreshing,
    error,
    refresh,
    studyPackages,
    studyLoaded,
    isStudyLoading,
    studyError,
    details,
    loadStudy,
    loadDetails,
  } = useDocumentQuery(user?.id ?? null);
  const id = params.get("id");
  const legacyStudy = params.get("filter") === "Study";
  const requestedTab = params.get("tab");
  const tab =
    TABS.find((value) => value === requestedTab) ??
    (legacyStudy ? "notes" : "all");
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    if (legacyStudy && !requestedTab) {
      const compatibleParams = new URLSearchParams(params.toString());
      compatibleParams.delete("filter");
      compatibleParams.set("tab", "notes");
      router.replace(`/documents?${compatibleParams.toString()}`, {
        scroll: false,
      });
    }
  }, [legacyStudy, params, requestedTab, router]);

  useEffect(() => {
    if (tab !== "all" && user) void loadStudy();
  }, [loadStudy, tab, user]);

  useEffect(() => {
    if (tab === "all" && params.get("q")?.trim() && user) {
      void loadStudy();
    }
  }, [loadStudy, params, tab, user]);

  useEffect(() => {
    if (id && user) void loadDetails(id);
  }, [id, loadDetails, user]);

  const libraryDocuments = useMemo(
    () =>
      documents.map((document) => {
        const studyPackage = studyPackages[document.id];
        return studyPackage
          ? {
              ...document,
              summary: studyPackage.summary || document.summary,
              overview: studyPackage.overview || document.overview,
              keyPoints:
                studyPackage.keyPoints.length > 0
                  ? studyPackage.keyPoints
                  : document.keyPoints,
              studyPackage,
            }
          : document;
      }),
    [documents, studyPackages],
  );
  const activeDocuments = useMemo(
    () =>
      libraryDocuments.filter(
        (document) =>
          document.status === "uploading" ||
          document.status === "processing",
      ),
    [libraryDocuments],
  );
  const document = id ? details[id] : undefined;
  const studyTabLoading =
    tab !== "all" && !studyLoaded && !studyError;
  const errorMessage = studyError ?? statusError ?? error;

  useEffect(() => {
    if (!user || !activeDocuments.length) return;

    let cancelled = false;
    let timer: number;
    const poll = async () => {
      if (cancelled) return;

      try {
        const statuses = await getDocumentStatuses(
          activeDocuments.map((document) => document.id),
        );
        if (cancelled) return;

        const statusesById = new Map(
          statuses.map((status) => [status.documentId, status]),
        );
        const completedIds: string[] = [];

        for (const activeDocument of activeDocuments) {
          const status = statusesById.get(activeDocument.id);
          if (!status) continue;

          if (
            status.status !== activeDocument.status ||
            status.errorMessage !== activeDocument.errorMessage ||
            status.updatedAt !== activeDocument.updatedAt
          ) {
            updateCachedDocument(user.id, {
              ...activeDocument,
              status: status.status,
              errorMessage: status.errorMessage,
              updatedAt: status.updatedAt,
            });
          }

          if (status.status === "completed") {
            completedIds.push(activeDocument.id);
          }
        }

        await Promise.all(
          completedIds.map((documentId) => loadDetails(documentId, true)),
        );
        if (statuses.length !== activeDocuments.length) {
          await refresh();
        }
        if (cancelled) return;
        setStatusError(null);
      } catch (error) {
        if (cancelled) return;
        setStatusError(
          error instanceof Error
            ? error.message
            : "Unable to refresh processing status.",
        );
      }

      if (cancelled) return;
      timer = window.setTimeout(() => void poll(), 5000);
    };

    timer = window.setTimeout(() => void poll(), 5000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeDocuments, loadDetails, refresh, user]);

  const handleRetry = async (documentId: string) => {
    try {
      await retryProcessing(documentId);
      await refresh();
      requireStudyGeneration(await loadDetails(documentId, true));
      const studyResult = await loadStudy(undefined, true);
      if (!studyResult.ok) {
        throw new Error(studyResult.error);
      }

      pushToast({
        title: "Retry complete",
        description: "The document and its study materials have been refreshed.",
        variant: "success",
      });
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Retry could not start.";
      pushToast({
        title: "Retry failed",
        description: message,
        variant: "error",
      });
    }
  };

  const handleGenerateStudy = async (currentDocument: ProcessedDocument) => {
    setIsGenerating((current) => ({
      ...current,
      [currentDocument.id]: true,
    }));

    try {
      await retryProcessing(currentDocument.id);
      await refresh();
      requireStudyGeneration(
        await loadDetails(currentDocument.id, true),
      );
      const studyResult = await loadStudy(undefined, true);
      if (!studyResult.ok) {
        throw new Error(studyResult.error);
      }
      pushToast({
        title: "Study tools updated",
        description: `${currentDocument.filename} has been refreshed.`,
        variant: "success",
      });
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Generation failed, please retry.";
      pushToast({
        title: "Study tools unavailable",
        description: message,
        variant: "error",
      });
    } finally {
      setIsGenerating((current) => ({
        ...current,
        [currentDocument.id]: false,
      }));
    }
  };

  const exportDocument = async (currentDocument: ProcessedDocument) => {
    if (!user) return;

    await loadStudy(currentDocument.id);
    const studyPackage = getCachedStudyPackage(user.id, currentDocument.id);
    if (!studyPackage) {
      pushToast({
        title: "Export unavailable",
        description: "Study materials are not available for this document yet.",
        variant: "error",
      });
      return;
    }

    try {
      exportStudyPackage({ ...currentDocument, studyPackage }, "markdown");
      pushToast({ title: "Download started", variant: "success" });
    } catch {
      pushToast({ title: "Export unavailable", variant: "error" });
    }
  };

  const studyDocument = async (currentDocument: ProcessedDocument) => {
    if (!user) return;

    await loadStudy(currentDocument.id);
    const studyPackage = getCachedStudyPackage(user.id, currentDocument.id);
    if (studyPackage?.flashcards.length) {
      router.push(
        `/documents?id=${encodeURIComponent(currentDocument.id)}&view=cards`,
      );
      return;
    }

    pushToast({
      title: "No flashcards available",
      description: "Generate study tools before opening flashcards.",
      variant: "info",
    });
  };

  return id ? (
    <>
      <Link href={`/documents?tab=${tab}`}>← My Library</Link>
      {errorMessage && document && (
        <div className="library-error" role="alert">
          <span>{errorMessage}</span>
          <Button
            onClick={() => {
              if (id) void loadDetails(id, true);
            }}
          >
            Try again
          </Button>
        </div>
      )}
      {document ? (
        <DocumentCard
          key={document.id}
          document={document}
          onRetry={() => void handleRetry(document.id)}
          onGenerateStudy={() => void handleGenerateStudy(document)}
          isGenerating={Boolean(isGenerating[document.id])}
          onExport={exportStudyPackage}
        />
      ) : isLoading || !documentsLoaded ? (
        <DocumentSkeleton />
      ) : (
        <section className="library-error" role="alert">
          <span>
            {errorMessage || "This document is unavailable in your library."}
          </span>
          <Button onClick={() => void refresh()}>Try again</Button>
        </section>
      )}
    </>
  ) : (
    <Shelf
      key={params.toString()}
      docs={libraryDocuments}
      tab={tab}
      initial={params.get("q") || ""}
      loading={(isLoading && !documentsLoaded) || studyTabLoading}
      refreshing={isRefreshing || isStudyLoading}
      errorMessage={errorMessage}
      onRetry={() => {
        if (studyError) void loadStudy(undefined, true);
        else void refresh();
      }}
      onExportDocument={(currentDocument) => void exportDocument(currentDocument)}
      onStudyDocument={(currentDocument) => void studyDocument(currentDocument)}
      onStudyNeeded={() => void loadStudy()}
      onSearch={(query) => {
        if (query.trim()) void loadStudy();
      }}
    />
  );
}

function DocumentSkeleton() {
  return (
    <article className="reader reader-skeleton" aria-busy="true">
      <span className="skeleton-line filename" />
      <span className="skeleton-line metadata" />
      <div className="tools">
        <span className="skeleton-line status" />
        <span className="skeleton-line action" />
      </div>
      <div className="study-skeleton" />
    </article>
  );
}
