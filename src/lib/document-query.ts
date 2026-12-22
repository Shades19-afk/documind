"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  getDocumentDetails,
  getUserDocuments,
  type ProcessedDocument,
  type StudyPackage,
} from "@/lib/processing-client";
import { clearCachedDocuments } from "@/lib/processing-cache";

const STALE_TIME_MS = 120_000;

export interface DocumentQuerySnapshot {
  documents: ProcessedDocument[];
  documentsLoaded: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  studyPackages: Record<string, StudyPackage>;
  studyLoaded: boolean;
  isStudyLoading: boolean;
  studyError: string | null;
  details: Record<string, ProcessedDocument>;
}

type StudyLoadResult =
  | { ok: true }
  | { ok: false; error: string };

interface DocumentCacheEntry {
  snapshot: DocumentQuerySnapshot;
  listeners: Set<() => void>;
  documentsFetchedAt: number;
  studyFetchedAt: number;
  detailFetchedAt: Record<string, number>;
  revision: number;
  documentsRequest?: Promise<void>;
  studyRequest?: Promise<StudyLoadResult>;
  studyRequests: Map<string, Promise<StudyLoadResult>>;
  detailRequests: Map<string, Promise<ProcessedDocument | undefined>>;
}

const EMPTY_SNAPSHOT: DocumentQuerySnapshot = {
  documents: [],
  documentsLoaded: false,
  isLoading: false,
  isRefreshing: false,
  error: null,
  studyPackages: {},
  studyLoaded: false,
  isStudyLoading: false,
  studyError: null,
  details: {},
};

const cache = new Map<string, DocumentCacheEntry>();

function getEntry(userId: string): DocumentCacheEntry {
  let entry = cache.get(userId);

  if (!entry) {
    entry = {
      snapshot: EMPTY_SNAPSHOT,
      listeners: new Set(),
      documentsFetchedAt: 0,
      studyFetchedAt: 0,
      detailFetchedAt: {},
      revision: 0,
      studyRequests: new Map(),
      detailRequests: new Map(),
    };
    cache.set(userId, entry);
  }

  return entry;
}

function publish(entry: DocumentCacheEntry, changes: Partial<DocumentQuerySnapshot>) {
  entry.snapshot = { ...entry.snapshot, ...changes };
  entry.listeners.forEach((listener) => listener());
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function loadUserDocuments(userId: string, force = false) {
  const entry = getEntry(userId);

  if (entry.documentsRequest) return entry.documentsRequest;
  if (
    !force &&
    entry.snapshot.documentsLoaded &&
    Date.now() - entry.documentsFetchedAt < STALE_TIME_MS
  ) {
    return Promise.resolve();
  }

  const revision = entry.revision;
  publish(entry, {
    isLoading: !entry.snapshot.documentsLoaded,
    isRefreshing: entry.snapshot.documentsLoaded,
    error: null,
  });

  const request = getUserDocuments()
    .then((documents) => {
      if (cache.get(userId) !== entry || revision !== entry.revision) return;
      entry.documentsFetchedAt = Date.now();
      const mergedDocuments = documents.map((document) => {
        const detail = entry.snapshot.details[document.id];
        if (detail) {
          return {
            ...detail,
            status: document.status,
            errorMessage: document.errorMessage,
            updatedAt: document.updatedAt,
            generationStatus: document.generationStatus,
            generationErrorMessage: document.generationErrorMessage,
          };
        }

        const studyPackage = entry.snapshot.studyPackages[document.id];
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
      });
      publish(entry, {
        documents: mergedDocuments,
        documentsLoaded: true,
        error: null,
      });
    })
    .catch((error: unknown) => {
      if (cache.get(userId) !== entry) return;
      publish(entry, {
        error: errorMessage(error, "Unable to load your documents."),
      });
    })
    .finally(() => {
      if (cache.get(userId) !== entry) return;
      entry.documentsRequest = undefined;
      publish(entry, { isLoading: false, isRefreshing: false });
    });

  entry.documentsRequest = request;
  return request;
}

export function loadUserStudyPackages(
  userId: string,
  documentId?: string,
  force = false,
): Promise<StudyLoadResult> {
  const entry = getEntry(userId);

  if (documentId) {
    const activeRequest = entry.studyRequests.get(documentId);
    if (activeRequest) return activeRequest;
    if (!force && entry.snapshot.studyPackages[documentId]) {
      return Promise.resolve<StudyLoadResult>({ ok: true });
    }
  } else {
    if (entry.studyRequest) return entry.studyRequest;
    if (!force && entry.snapshot.studyLoaded) {
      return Promise.resolve<StudyLoadResult>({ ok: true });
    }
  }

  const params = documentId ? `?id=${encodeURIComponent(documentId)}` : "";
  const request = fetch(`/api/documents/study${params}`, {
    cache: "no-store",
  })
    .then(async (response) => {
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(body?.error || "Unable to load study materials.");
      }

      return (await response.json()) as {
        studyPackages: Record<string, StudyPackage>;
      };
    })
    .then(({ studyPackages }) => {
      if (cache.get(userId) !== entry) {
        return {
          ok: false as const,
          error: "Study materials are no longer available.",
        };
      }
      const mergedPackages = {
        ...entry.snapshot.studyPackages,
        ...studyPackages,
      };
      publish(entry, {
        studyPackages: mergedPackages,
        documents: entry.snapshot.documents.map((document) => {
          const studyPackage = mergedPackages[document.id];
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
        studyLoaded: entry.snapshot.studyLoaded || !documentId,
        studyError: null,
      });
      if (documentId) entry.studyRequests.delete(documentId);
      else entry.studyFetchedAt = Date.now();
      return { ok: true as const };
    })
    .catch((error: unknown) => {
      const message = errorMessage(error, "Unable to load study materials.");
      if (cache.get(userId) === entry) {
        publish(entry, { studyError: message });
      }
      return { ok: false as const, error: message };
    })
    .finally(() => {
      if (cache.get(userId) !== entry) return;
      if (documentId) {
        entry.studyRequests.delete(documentId);
      } else {
        entry.studyRequest = undefined;
        publish(entry, { isStudyLoading: false });
      }
    });

  if (documentId) {
    entry.studyRequests.set(documentId, request);
  } else {
    entry.studyRequest = request;
    publish(entry, { isStudyLoading: true, studyError: null });
  }

  return request;
}

export function loadDocumentDetails(
  userId: string,
  documentId: string,
  force = false,
) {
  const entry = getEntry(userId);
  const activeRequest = entry.detailRequests.get(documentId);
  if (activeRequest) return activeRequest;
  if (
    !force &&
    entry.snapshot.details[documentId] &&
    Date.now() - (entry.detailFetchedAt[documentId] ?? 0) < STALE_TIME_MS
  ) {
    return Promise.resolve(entry.snapshot.details[documentId]);
  }

  const request = getDocumentDetails(documentId)
    .then((document) => {
      if (cache.get(userId) !== entry) return undefined;
      entry.detailFetchedAt[documentId] = Date.now();
      const details = { ...entry.snapshot.details, [documentId]: document };
      const documents = [
        document,
        ...entry.snapshot.documents.filter((item) => item.id !== documentId),
      ];
      const studyPackages = document.studyPackage
        ? { ...entry.snapshot.studyPackages, [documentId]: document.studyPackage }
        : entry.snapshot.studyPackages;
      publish(entry, { details, documents, studyPackages });
      return document;
    })
    .catch((error: unknown) => {
      if (cache.get(userId) !== entry) return;
      publish(entry, {
        error: errorMessage(error, "Unable to load this document."),
      });
      return undefined;
    })
    .finally(() => {
      if (cache.get(userId) === entry) entry.detailRequests.delete(documentId);
    });

  entry.detailRequests.set(documentId, request);
  return request;
}

export function updateCachedDocument(userId: string, document: ProcessedDocument) {
  const entry = getEntry(userId);
  entry.revision += 1;
  entry.documentsFetchedAt = Date.now();
  publish(entry, {
    documents: [
      document,
      ...entry.snapshot.documents.filter((item) => item.id !== document.id),
    ],
    documentsLoaded: true,
    studyLoaded: document.studyPackage
      ? entry.snapshot.studyLoaded
      : false,
    details: document.extractedText
      ? { ...entry.snapshot.details, [document.id]: document }
      : entry.snapshot.details,
    studyPackages: document.studyPackage
      ? { ...entry.snapshot.studyPackages, [document.id]: document.studyPackage }
      : entry.snapshot.studyPackages,
    error: null,
  });
}

export function clearDocumentQueryCache() {
  cache.clear();
  clearCachedDocuments();
}

export function getCachedStudyPackage(userId: string, documentId: string) {
  return getEntry(userId).snapshot.studyPackages[documentId];
}

export function getCachedDocument(userId: string, documentId: string) {
  const entry = getEntry(userId);
  return (
    entry.snapshot.documents.find((document) => document.id === documentId) ??
    entry.snapshot.details[documentId]
  );
}

export function useDocumentQuery(userId: string | null) {
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!userId) return () => undefined;
      const entry = getEntry(userId);
      entry.listeners.add(listener);
      return () => entry.listeners.delete(listener);
    },
    [userId],
  );
  const getSnapshot = useCallback(
    () => (userId ? getEntry(userId).snapshot : EMPTY_SNAPSHOT),
    [userId],
  );
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_SNAPSHOT);

  useEffect(() => {
    if (userId) void loadUserDocuments(userId);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const refreshIfStale = () => {
      if (document.visibilityState === "visible") {
        void loadUserDocuments(userId);
      }
    };
    window.addEventListener("focus", refreshIfStale);
    document.addEventListener("visibilitychange", refreshIfStale);
    return () => {
      window.removeEventListener("focus", refreshIfStale);
      document.removeEventListener("visibilitychange", refreshIfStale);
    };
  }, [userId]);

  const refresh = useCallback(
    () => (userId ? loadUserDocuments(userId, true) : Promise.resolve()),
    [userId],
  );
  const loadStudy = useCallback(
    (documentId?: string, force = false) =>
      userId
        ? loadUserStudyPackages(userId, documentId, force)
        : Promise.resolve({
            ok: false as const,
            error: "Sign in to load study materials.",
          }),
    [userId],
  );
  const loadDetails = useCallback(
    (documentId: string, force = false) =>
      userId
        ? loadDocumentDetails(userId, documentId, force)
        : Promise.resolve(undefined),
    [userId],
  );

  return { ...snapshot, refresh, loadStudy, loadDetails };
}
