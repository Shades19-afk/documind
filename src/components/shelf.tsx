"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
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
  const seed = Array.from(doc.filename).reduce(
    (n, c) => n + c.charCodeAt(0),
    0,
  );
  return (
    <div aria-hidden="true" className={"cover tone" + (seed % 4)}>
      <small>PDF · {doc.pageCount} pp.</small>
      <strong>{doc.filename.replace(/\.pdf$/i, "")}</strong>
      <i />
      <p>{doc.summary}</p>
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
export function Latest({ doc }: { doc?: Doc }) {
  return (
    <section className="latest">
      <small>{doc ? "Latest document" : "Sample document"}</small>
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
            </>
          ) : (
            <p>Explore a summary, notes and flashcards.</p>
          )}
        </div>
      </div>
      <Link href={doc ? docLink(doc) : "/how-it-works#compare"}>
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
  study = false,
}: {
  docs: Doc[];
  recent?: boolean;
  initial?: string;
  study?: boolean;
}) {
  const [query, setQuery] = useState(initial),
    [filter, setFilter] = useState("All"),
    [order, sort] = useState("Newest"),
    [override, set] = useState<boolean>();
  const pref = useSyncExternalStore(subscribe, preference, () => false);
  const grid = override ?? pref;
  function view(next: boolean) {
    set(next);
    try {
      localStorage.setItem("dm-library", next ? "grid" : "list");
    } catch {}
  }
  const source = study
    ? docs.filter((d) => d.studyPackage && d.status === "completed")
    : docs;
  const matches = source
    .filter((d) => {
      const words = [
        d.filename,
        d.mimeType,
        d.status,
        d.summary,
        d.generationStatus,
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
        words.includes(query.trim().toLowerCase()) &&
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
  return (
    <section className="shelf">
      <div className="heading">
        {recent ? (
          <h2>Recent documents</h2>
        ) : (
          <h1>
            {study ? "Study materials" : "My documents"}{" "}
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
      <div className="filters">
        <label>
          <Search />
          <input
            type="search"
            aria-label="Search documents"
            value={query}
            placeholder="Search name, status or summary"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter documents"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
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
      {list.length ? (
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
              <QuickActions doc={doc} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            source.length
              ? "No matches"
              : study
                ? "No study materials yet"
                : "Your library is empty"
          }
          description={
            source.length
              ? "Try a different name or filter."
              : "Upload a PDF to start reading and studying."
          }
          actionLabel={source.length ? "Clear search" : "Upload PDF"}
          actionHref={source.length ? undefined : "/dashboard#upload-center"}
          onAction={() => {
            setQuery("");
            setFilter("All");
          }}
        />
      )}
    </section>
  );
}
function QuickActions({ doc }: { doc: Doc }) {
  const details = useRef<HTMLDetailsElement>(null);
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
        {available && doc.generationStatus !== "generating" && (
          <button onClick={() => exportStudyPackage(doc, "markdown")}>
            Export Markdown
          </button>
        )}
      </div>
    </details>
  );
}
