"use client";
import Link from "next/link";
import {
  useDeferredValue,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowUpRight,
  LayoutGrid,
  List,
  Search,
  Ellipsis,
  FileText,
  Layers,
} from "lucide-react";
import {
  exportStudyPackage,
  formatDate,
  formatBytes,
  type ProcessedDocument as Doc,
} from "@/lib/processing-client";
import { docLink } from "./workspace";
import { EmptyState } from "./empty-state";
import { Artwork } from "./artwork";
import { useToast } from "./ui/toast";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}
function preference() {
  try {
    return localStorage.getItem("dm-library") === "grid";
  } catch {
    return false;
  }
}
export function Cover({ doc }: { doc: Doc }) {
  const seed = Array.from(doc.id).reduce(
    (n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 0);
  const style = seed % 6;
  return (
    <div aria-hidden="true" className={"cover tone" + style}>
      <small>{doc.mimeType.split("/").pop()?.toUpperCase()} · {doc.pageCount} pp.</small>
      <strong>{doc.filename.replace(/\.pdf$/i, "")}</strong>
      <svg className="cover-engraving" viewBox="0 0 100 64" fill="none" stroke="currentColor" strokeWidth=".8">
        {style === 0 && Array.from({length: 8}, (_, i) => <path key={i} d={`M0 ${58-i*3} 25 ${25-i*2} 40 ${43-i*3} 67 ${7+i*3} 100 ${54+i}`} />)}
        {style === 1 && <><path d="M50 62Q37 35 54 2M50 53Q15 48 15 20Q45 23 50 53M47 36Q80 31 86 4Q56 5 47 36M49 19Q25 18 25 0Q45 0 49 19" />{[0,1,2,3].map(i => <path key={i} d={`M48 ${50-i*9}l${i%2?20:-20} -12`} />)}</>}
        {style === 2 && Array.from({length: 7}, (_, i) => <rect key={i} x={15+i*4} y={5+i*4} width={70-i*8} height={54-i*8} transform="rotate(13 50 32)" />)}
        {style === 3 && <><rect x="9" y="7" width="82" height="50" /><rect x="13" y="11" width="74" height="42" /><path d="M20 23h60M20 41h60" /><text x="50" y="36" fontSize="10" fontFamily="Georgia" textAnchor="middle" fill="currentColor" stroke="none">RESEARCH</text></>}
        {style === 4 && <><path d="M10 8h80M10 56h80" /><text x="50" y="48" fontSize="45" fontFamily="Georgia" textAnchor="middle" fill="currentColor" stroke="none">{doc.filename[0]?.toUpperCase()}</text></>}
        {style === 5 && <><path d="M7 58h86M14 54h72M20 20h60L50 4ZM25 24v28M37 24v28M50 24v28M63 24v28M75 24v28" />{[0,1,2,3,4].map(i => <path key={i} d={`M${23+i*12.5} 24v28`} />)}</>}
      </svg>
      <span className="cover-ribbon" />
    </div>
  );
}
function needsReview(doc: Doc) {
  return (
    !!doc.generationErrorMessage ||
    ["quota_exceeded", "generation_failed", "retry_pending"].includes(
      doc.generationStatus || "",
    )
  );
}
function Status({ doc }: { doc: Doc }) {
  const review = needsReview(doc);
  return (
    <span className="stage" data-state={review ? "failed" : doc.status}>
      {doc.status === "failed"
        ? "Needs retry"
        : review
          ? "Review tools"
          : doc.status === "completed"
            ? "Ready"
            : doc.status}
    </span>
  );
}
export function Latest({
  doc,
  loading = false,
  progress,
}: {
  doc?: Doc;
  loading?: boolean;
  progress?: number;
}) {
  if (loading) {
    return (
      <section className="latest latest-loading" aria-busy="true">
        <small>Continue reading</small>
        <div>
          <span className="skeleton-thumb" />
          <div>
            <span className="skeleton-line filename" />
            <span className="skeleton-line metadata" />
            <span className="skeleton-line status" />
          </div>
        </div>
        <span className="skeleton-line action" />
      </section>
    );
  }

  return (
    <section className="latest">
      <small>{doc ? progress !== undefined ? "Continue reading" : "Latest document" : "Sample document"}</small>
      <div>
        {doc ? <Cover doc={doc} /> : <Artwork kind="notes" />}
        <div>
          <h2>{doc?.filename || "The Alpine Forest"}</h2>
          {doc ? (
            <>
              <p>
                {doc.pageCount} pages · {formatDate(doc.uploadedAt)}
              </p>
              <Status doc={doc} />
              {progress !== undefined && <div className="latest-progress"><progress aria-label="Last reading position" max={100} value={progress} /><small>{progress}% read</small></div>}
            </>
          ) : (
            <p>Explore a summary, notes and flashcards.</p>
          )}
        </div>
      </div>
      <Link href={doc ? docLink(doc) + (progress !== undefined ? "&view=reading" : "") : "/how-it-works#compare"}>
        {doc ? "Open document" : "Explore sample"}
        <ArrowUpRight />
      </Link>
    </section>
  );
}
export function Shelf({
  docs,
  recent = false,
  initial = "",
  tab = "all",
  loading = false,
  refreshing = false,
  errorMessage,
  onRetry,
  onExportDocument,
  onStudyDocument,
  onSearch,
  onStudyNeeded,
}: {
  docs: Doc[];
  recent?: boolean;
  initial?: string;
  tab?: "all" | "summaries" | "notes" | "flashcards";
  loading?: boolean;
  refreshing?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onExportDocument?: (document: Doc) => void;
  onStudyDocument?: (document: Doc) => void;
  onSearch?: (query: string) => void;
  onStudyNeeded?: () => void;
}) {
  const [query, setQuery] = useState(initial),
    [filter, setFilter] = useState("All"),
    [order, sort] = useState("Newest"),
    [override, set] = useState<boolean>();
  const deferredQuery = useDeferredValue(query);
  const pref = useSyncExternalStore(subscribe, preference, () => false);
  const grid = override ?? pref;
  function view(next: boolean) {
    set(next);
    try {
      localStorage.setItem("dm-library", next ? "grid" : "list");
    } catch {}
  }
  const source =
    tab === "all"
      ? docs
      : docs.filter((document) => {
          if (document.status !== "completed" || !document.studyPackage) {
            return false;
          }
          if (tab === "summaries") {
            return Boolean(document.studyPackage.summary);
          }
          if (tab === "notes") {
            const p = document.studyPackage;
            return Boolean(
              p.studyNotes.length ||
                p.sectionSummaries.length ||
                p.keyTakeaways.length ||
                p.keyPoints.length ||
                p.importantConcepts.length ||
                p.importantTopics.length,
            );
          }
          return Boolean(document.studyPackage.flashcards.length);
        });
  const matches = source
    .filter((d) => {
      const words = [
        d.filename,
        d.mimeType,
        d.status,
        d.summary,
        d.generationStatus,
        d.studyPackage?.studyNotes.join(" "),
        d.studyPackage?.keyPoints.join(" "),
        d.studyPackage?.keyTakeaways.join(" "),
        d.studyPackage?.importantConcepts.join(" "),
        d.studyPackage?.importantTopics.join(" "),
        d.studyPackage?.sectionSummaries
          .map((section) => `${section.heading} ${section.summary}`)
          .join(" "),
        d.studyPackage?.flashcards
          .map((card) => `${card.front} ${card.back}`)
          .join(" "),
        needsReview(d)
          ? "review tools"
          : d.status === "completed"
            ? "ready"
            : d.status === "failed"
              ? "needs retry"
              : "",
      ]
        .join(" ")
        .toLowerCase();
      return (
        words.includes(deferredQuery.trim().toLowerCase()) &&
        (filter === "All" ||
          (filter === d.status &&
            (filter !== "completed" || !needsReview(d))) ||
          (filter === "processing" && d.status === "uploading") ||
          (filter === "failed" && needsReview(d)) ||
          (filter === "cards" && d.studyPackage?.flashcards?.length))
      );
    })
    .sort((a, b) =>
      order === "Name"
        ? a.filename.localeCompare(b.filename)
        : (order === "Newest" ? 1 : -1) *
          (Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)),
    );
  const list = recent ? matches.slice(0, 6) : matches;
  const queryChanged = (value: string) => {
    setQuery(value);
    onSearch?.(value);
  };
  return (
    <section className="shelf">
      <div className="heading">
        {recent ? (
          <h2>Recent documents</h2>
        ) : (
          <h1>
            My Library{" "}
            <sup>{source.length}</sup>
          </h1>
        )}
        {recent ? (
          <Link href="/documents">View all →</Link>
        ) : (
          <Link className="btn" href="/dashboard#upload-center">
            + Upload PDF
          </Link>
        )}
      </div>
      {!recent && (
        <nav className="library-tabs" aria-label="Library views">
          {(
            [
              ["all", "All Documents"],
              ["summaries", "Summaries"],
              ["notes", "Notes"],
              ["flashcards", "Flashcards"],
            ] as const
          ).map(([value, label]) => (
            <Link
              key={value}
              href={
                `/documents?tab=${value}` +
                (query.trim() ? `&q=${encodeURIComponent(query.trim())}` : "")
              }
              aria-current={tab === value ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      <div className="filters">
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search documents"
            value={query}
            placeholder="Search name, status or summary"
            onChange={(e) => queryChanged(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter documents"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            if (e.target.value === "cards") onStudyNeeded?.();
          }}
        >
          <option value="All">All statuses</option>
          <option value="completed">Ready</option>
          <option value="processing">Processing</option>
          <option value="failed">Needs attention</option>
          <option value="cards">Has flashcards</option>
        </select>
        <select
          aria-label="Sort documents"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option>Newest</option>
          <option>Oldest</option>
          <option>Name</option>
        </select>
        <div className="switch">
          {[List, LayoutGrid].map((Icon, i) => (
            <button
              key={i}
              title={i ? "Grid view" : "List view"}
              aria-label={i ? "Grid view" : "List view"}
              aria-pressed={grid === !!i}
              onClick={() => view(!!i)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      {refreshing && (
        <p className="refresh-indicator" role="status">
          Refreshing your library…
        </p>
      )}
      {errorMessage && docs.length > 0 && (
        <div className="library-error" role="alert">
          <span>{errorMessage}</span>
          {onRetry && (
            <button type="button" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}
      {loading ? (
        <div
          className={grid ? "tiles" : "catalog"}
          aria-label="Loading documents"
          aria-busy="true"
        >
          {!grid && (
            <div className="columns" aria-hidden="true">
              <span>Document</span>
              <span>Uploaded</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
          )}
          {Array.from({ length: 4 }, (_, index) => (
            <div className="record skeleton-record" key={index}>
              <div className="record-name">
                <span className="skeleton-thumb" />
                <div>
                  <span className="skeleton-line filename" />
                  <span className="skeleton-line metadata" />
                </div>
              </div>
              <span className="skeleton-line metadata" />
              <span className="skeleton-line status" />
              <span className="skeleton-line action" />
            </div>
          ))}
        </div>
      ) : list.length ? (
        <div className={grid ? "tiles" : "catalog"}>
          {!grid && (
            <div className="columns">
              <span>Document</span>
              <span>Uploaded</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
          )}
          {list.map((doc, i) => (
            <div
              key={doc.id}
              className="record"
              style={{ animationDelay: Math.min(i, 6) * 35 + "ms" }}
            >
              <div className="record-name">
                <div className="jacket">
                  <Cover doc={doc} />
                </div>
                <div>
                  <Link className="open-doc" href={docLink(doc)}>
                    {doc.filename}
                  </Link>
                  <small>
                    {doc.pageCount} pages · {formatBytes(doc.sizeBytes)}{" "}
                    {doc.studyPackage ? <Layers /> : <FileText />}
                  </small>
                </div>
              </div>
              <time>{formatDate(doc.uploadedAt)}</time>
              <Status doc={doc} />
              <QuickActions
                doc={doc}
                onExportDocument={onExportDocument}
                onStudyDocument={onStudyDocument}
              />
              {tab !== "all" && <StudyMaterial document={doc} tab={tab} />}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            errorMessage && !docs.length
              ? "Library unavailable"
              : source.length
              ? "No matches"
              : tab !== "all"
                ? `No ${tab} yet`
                : "Your library is empty"
          }
          description={
            errorMessage && !docs.length
              ? "Your library could not be loaded. Try again."
              : source.length
              ? "Try a different name or filter."
              : tab !== "all"
                ? `Study ${tab} will appear here when available.`
                : "Upload a PDF to start reading and studying."
          }
          actionLabel={
            errorMessage && !docs.length
              ? "Try again"
              : source.length
                ? "Clear search"
                : "Upload PDF"
          }
          actionHref={
            errorMessage && !docs.length
              ? undefined
              : source.length || tab !== "all"
                ? undefined
                : "/dashboard#upload-center"
          }
          onAction={() => {
            if (errorMessage && !docs.length) {
              onRetry?.();
            } else {
              queryChanged("");
              setFilter("All");
            }
          }}
        />
      )}
    </section>
  );
}
function StudyMaterial({
  document,
  tab,
}: {
  document: Doc;
  tab: "summaries" | "notes" | "flashcards";
}) {
  const study = document.studyPackage;
  if (!study) return null;

  if (tab === "summaries") {
    return (
      <div className="study-material">
        <strong>Summary</strong>
        <p>{study.summary}</p>
        {study.detailedSummary && study.detailedSummary !== study.summary && (
          <p>{study.detailedSummary}</p>
        )}
      </div>
    );
  }

  if (tab === "notes") {
    const notes = [
      ...study.studyNotes,
      ...study.keyTakeaways,
      ...study.keyPoints,
      ...study.importantConcepts,
      ...study.importantTopics,
      ...study.sectionSummaries.map(
        (section) => `${section.heading}: ${section.summary}`,
      ),
    ];
    return (
      <div className="study-material">
        <strong>Study notes</strong>
        <ul>
          {notes.map((note, index) => (
            <li key={`${document.id}-note-${index}`}>{note}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="study-material">
      <strong>{study.flashcards.length} flashcards</strong>
      <div className="library-flashcards">
        {study.flashcards.map((card, index) => (
          <details key={`${document.id}-card-${index}`}>
            <summary>{card.front}</summary>
            <p>{card.back}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function QuickActions({
  doc,
  onExportDocument,
  onStudyDocument,
}: {
  doc: Doc;
  onExportDocument?: (document: Doc) => void;
  onStudyDocument?: (document: Doc) => void;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const { pushToast } = useToast();
  const available = doc.status === "completed" && doc.studyPackage;
  return (
    <details
      className="quick"
      ref={details}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary
        aria-label={"Actions for " + doc.filename}
        title="Document actions"
      >
        <Ellipsis />
      </summary>
      <div
        onClick={() => {
          if (details.current) details.current.open = false;
        }}
      >
        <Link href={docLink(doc)}>
          {doc.status === "failed" ? "Review failure" : "Open document"}
        </Link>
        {available && available.flashcards?.length > 0 && (
          <Link href={docLink(doc) + "&view=cards"}>Study flashcards</Link>
        )}
        {!available &&
          onStudyDocument &&
          doc.status === "completed" && (
            <button onClick={() => onStudyDocument(doc)}>
              Find flashcards
            </button>
          )}
        {available && doc.generationStatus !== "generating" && (
          <button onClick={() => {
            try {
              exportStudyPackage(doc, "markdown");
              pushToast({ title: "Download started", variant: "success" });
            } catch {
              pushToast({ title: "Export unavailable", variant: "error" });
            }
          }}>
            Export Markdown
          </button>
        )}
        {!available &&
          onExportDocument &&
          doc.status === "completed" && (
            <button onClick={() => onExportDocument(doc)}>
              Export Markdown
            </button>
          )}
      </div>
    </details>
  );
}
