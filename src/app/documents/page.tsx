"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Shelf } from "@/components/shelf";
import { Workspace } from "@/components/workspace";

import { Button } from "@/components/ui/button";

import { DocumentCard } from "@/components/processing/document-card";

import { useToast } from "@/components/ui/toast";
import {
  exportStudyPackage,
  getDocumentDetails,
  getDocumentStatus,
  getUserDocuments,
  ProcessedDocument,
  retryProcessing,
} from "@/lib/processing-client";

function LibrarySkeleton() {
  return (
    <div className="grid gap-3">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="h-20 animate-pulse rounded-2xl border border-border bg-muted"
        />
      ))}
    </div>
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
  const params = useSearchParams(),
    id = params.get("id"),
    study = params.get("filter") === "Study";
  const { pushToast } = useToast();
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<Record<string, boolean>>({});

  const refreshDocuments = useCallback(async () => {
    try {
      const serverDocuments = await getUserDocuments();

      const refreshedDocuments = await Promise.all(
        serverDocuments.map(async (document) => {
          try {
            const status = await getDocumentStatus(document.id);

            if (status.status === "completed") {
              return await getDocumentDetails(document.id);
            }

            return {
              ...document,
              status: status.status,
              errorMessage: status.errorMessage,
              updatedAt: status.updatedAt,
            };
          } catch {
            return document;
          }
        }),
      );

      setDocuments(refreshedDocuments);
      setErrorMessage(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to refresh the document library.";
      setErrorMessage(message);
      pushToast({
        title: "Library refresh failed",
        description: message,
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void refreshDocuments();
  }, [refreshDocuments]);

  const handleRetry = async (documentId: string) => {
    try {
      await retryProcessing(documentId);

      pushToast({
        title: "Retry started",
        description: "The document is being reprocessed in the background.",
        variant: "info",
      });

      window.setTimeout(() => {
        void refreshDocuments();
      }, 1500);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Retry could not start.";
      pushToast({
        title: "Retry failed",
        description: message,
        variant: "error",
      });
    }
  };

  const handleGenerateStudy = async (documentId: string) => {
    const currentDocument = documents.find(
      (document) => document.id === documentId,
    );

    if (!currentDocument) {
      return;
    }

    setIsGenerating((current) => ({ ...current, [documentId]: true }));

    try {
      await retryProcessing(documentId);
      pushToast({
        title: "Study tools updated",
        description: `${currentDocument.filename} is being re-generated and saved to your library.`,
        variant: "success",
      });
      window.setTimeout(() => {
        void refreshDocuments();
      }, 1500);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Generation failed, please retry";
      pushToast({
        title: "Study tools unavailable",
        description: message,
        variant: "error",
      });
    } finally {
      setIsGenerating((current) => ({ ...current, [documentId]: false }));
    }
  };

  const doc = documents.find((d) => d.id === id);
  useEffect(() => {
    if (
      !documents.some(
        (d) =>
          ["uploading", "processing"].includes(d.status) ||
          d.generationStatus === "generating",
      )
    )
      return;
    const timer = setTimeout(() => void refreshDocuments(), 5000);
    return () => clearTimeout(timer);
  }, [documents, refreshDocuments]);
  return (
    <Workspace
      documents={documents}
      title={id ? "Reader" : study ? "Study materials" : "Documents"}
    >
      {errorMessage && (
        <p role="alert">
          {errorMessage}{" "}
          <Button onClick={() => void refreshDocuments()}>Try again</Button>
        </p>
      )}
      {id ? (
        <>
          <Link href="/documents">← All documents</Link>
          {isLoading ? (
            <LibrarySkeleton />
          ) : doc ? (
            <DocumentCard
              key={doc.id}
              document={doc}
              onRetry={() => void handleRetry(doc.id)}
              onGenerateStudy={() => void handleGenerateStudy(doc.id)}
              isGenerating={Boolean(isGenerating[doc.id])}
              onExport={exportStudyPackage}
            />
          ) : (
            <h1>Document unavailable</h1>
          )}
        </>
      ) : isLoading ? (
        <LibrarySkeleton />
      ) : (
        <Shelf
          docs={documents}
          study={study}
          initial={params.get("q") || ""}
          key={params.toString()}
        />
      )}{" "}
    </Workspace>
  );
}
