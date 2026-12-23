import { useState, useRef, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import type { ProcessedDocument, Flashcard } from "@/lib/processing-client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/auth/context";
import { getSavedReadingPosition, saveReadingPosition } from "./reading-position";

function Deck({ cards }: { cards: Flashcard[] }) {
  const [index, set] = useState(0),
    [revealed, flip] = useState(false);
  const current = Math.min(index, cards.length - 1);
  const touchStart = useRef<{x: number; y: number} | null>(null);
  const swiped = useRef(false);
  function move(delta: number) {
    set(Math.min(cards.length - 1, Math.max(0, current + delta)));
    flip(false);
  }
  return (
    <section
      className="deck"
      aria-label="Flashcards"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <progress
        aria-label="Study progress"
        max={cards.length}
        value={current + 1}
      />
      <p aria-live="polite">
        Card {current + 1} of {cards.length}
      </p>
      <button
        className="face" data-revealed={revealed}
        aria-expanded={revealed}
        onTouchStart={(event) => {
          swiped.current = false;
          const point = event.touches[0];
          touchStart.current = { x: point.clientX, y: point.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClick={(event) => {
          if (!swiped.current || event.detail === 0) flip(!revealed);
          swiped.current = false;
        }}
      >
        <div className="card-turn" key={current}>
          <div className="card-front" aria-hidden={revealed}><strong>{cards[current].front}</strong><small>Reveal answer</small></div>
          <div className="card-back" aria-hidden={!revealed}><strong>{cards[current].front}</strong><span>{cards[current].back}</span><small>Hide answer</small></div>
        </div>
      </button>
      <div className="tools">
        <Button variant="outline" disabled={!current} onClick={() => move(-1)}>
          Previous
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            set(0);
            flip(false);
          }}
        >
          Restart
        </Button>
        <Button disabled={current === cards.length - 1} onClick={() => move(1)}>
          Next
        </Button>
      </div>
      {current === cards.length - 1 && revealed && <p className="deck-complete" role="status">✓ Deck complete</p>}
    </section>
  );
}
function group(name: string, values?: string[]) {
  return values?.length
    ? "## " + name + "\n\n" + values.map((value) => "- " + value).join("\n")
    : "";
}
export default function StudyOutput({
  doc,
  summary,
  overview,
  keyPoints,
}: {
  doc: ProcessedDocument;
  summary: string;
  overview: string;
  keyPoints: string[];
}) {
  const p = doc.studyPackage,
    { pushToast } = useToast();
  const { user } = useAuth();
  const view = useSearchParams().get("view");
  const [selected, choose] = useState(
    view === "cards" ? "Flashcards" : "Summary",
  );
  const output: Record<string, string> = {
    Summary: [...new Set([summary, overview, p?.detailedSummary])]
      .filter(Boolean)
      .join("\n\n"),
    "Key points": [
      group("Key points", keyPoints),
      group("Takeaways", p?.keyTakeaways),
      group("Concepts", p?.importantConcepts),
    ]
      .filter(Boolean)
      .join("\n\n"),
    Notes: [
      group("Study notes", p?.studyNotes),
      group("Topics", p?.importantTopics),
      ...(p?.sectionSummaries?.map(
        (s) => "## " + s.heading + "\n\n" + s.summary,
      ) ?? []),
    ]
      .filter(Boolean)
      .join("\n\n"),
    Flashcards:
      p?.flashcards?.map((c) => c.front + "\n" + c.back).join("\n\n") || "",
    "Extracted text":
      doc.extractedText || doc.chunks.map((c) => c.content).join("\n\n"),
  };
  const [mode, change] = useState(view === "reading" ? "Reading" : "Study");
  const progress = useRef<HTMLProgressElement>(null);
  const readingArea = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const source = output["Extracted text"];
  const reading = !!source && mode === "Reading";
  const split = !!source && mode === "Split";
  const active = reading
      ? "Extracted text"
      : output[selected]
        ? selected
        : "Summary",
    content = output[active];
  useEffect(() => {
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastPosition: number | undefined;
    const update = (event?: Event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const area = readingArea.current;
        if (!area || !progress.current) return;
        const pane = split ? area.querySelector(".prose") : null;
        const rect = area.getBoundingClientRect();
        const distance = pane ? pane.scrollHeight - pane.clientHeight : Math.max(0, rect.height - innerHeight + 100);
        const offset = pane ? pane.scrollTop : Math.max(0, 100 - rect.top);
        const percent = distance ? Math.min(100, offset / distance * 100)
          : Math.max(0, Math.min(100, (innerHeight - rect.top) / Math.max(1, rect.height) * 100));
        progress.current.value = percent;
        if (event?.type === "scroll" && user && (reading || split) && offset > 0) {
          lastPosition = percent;
          clearTimeout(timer);
          timer = setTimeout(() => saveReadingPosition(user.id, doc.id, percent), 250);
        }
      });
    };
    if (view === "reading" && reading && user && !restored.current) {
      restored.current = true;
      const saved = getSavedReadingPosition(user.id);
      const area = readingArea.current;
      if (area && saved?.documentId === doc.id && saved.percent > 0) {
        const rect = area.getBoundingClientRect();
        const distance = Math.max(0, rect.height - innerHeight + 100);
        window.scrollTo({ top: window.scrollY + rect.top - 100 + distance * saved.percent / 100 });
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(() => update());
    if (readingArea.current) observer.observe(readingArea.current);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      if (user && lastPosition !== undefined) saveReadingPosition(user.id, doc.id, lastPosition);
      observer.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [active, split, reading, content, user, doc.id, view]);
  return (
    <>
      <div className="reading-bar">
        <progress className="reading-progress" ref={progress} aria-label="Reading position" max={100} value={0} />
        {source && (
          <div className="switch">
            {["Reading", "Split", "Study"].map((m) => (
              <button
                key={m}
                title={m === "Reading" ? "Read extracted text" : m + " view"}
                aria-pressed={mode === m}
                onClick={() => change(m)}
              >
                {m}
              </button>
            ))}
          </div>
        )}
        <nav className="outputs" aria-label="Reading view">
          {Object.keys(output)
            .filter((k) => output[k] && k !== "Extracted text")
            .map((k) => (
              <button
                key={k}
                aria-pressed={k === active}
                onClick={() => {
                  choose(k);
                  if (reading) change("Study");
                }}
              >
                {k}
                {active === k && (
                  <motion.i layoutId="output" transition={{ duration: 0.2 }} />
                )}
              </button>
            ))}
          <button
            title={"Copy " + active.toLowerCase()}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(content);
                pushToast({
                  title: "Copied",
                  description: active + " copied to clipboard.",
                  variant: "success",
                });
              } catch {
                pushToast({
                  title: "Clipboard unavailable",
                  description: "Select and copy the text manually.",
                  variant: "error",
                });
              }
            }}
          >
            Copy
          </button>
        </nav>
      </div>
      <div className={split ? "spread" : "single"} ref={readingArea}>
        {split && (
          <div className="prose">
            <h2>Extracted text</h2>
            <SourceText text={source} />
          </div>
        )}
        <div className="prose" key={active}>
          {active === "Flashcards" && p ? (
            <Deck cards={p.flashcards} />
          ) : active === "Extracted text" ? (
            <SourceText text={content} />
          ) : (
            <Markdown remarkPlugins={[gfm]} disallowedElements={["img"]}>
              {content}
            </Markdown>
          )}
        </div>
      </div>
    </>
  );
}

function SourceText({ text }: { text: string }) {
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState(0);
  const result = useRef<HTMLElement>(null);
  const matches = useMemo(() => {
    if (!query.trim()) return [];
    const literal = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return Array.from(text.matchAll(new RegExp(literal, "gi")), (m) => m.index);
  }, [query, text]);
  const start = matches[position];
  return (
    <>
      <div className="tools source-search">
        <input
          type="search"
          aria-label="Find in extracted text"
          placeholder="Find in extracted text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPosition(0);
          }}
        />
        {query && (
          <span role="status">
            {matches.length
              ? position + 1 + " of " + matches.length
              : "No matches"}
          </span>
        )}
        <Button
          variant="outline"
          disabled={!matches.length}
          onClick={() => {
            result.current?.scrollIntoView({ block: "center" });
          }}
        >
          Show match
        </Button>
        {matches.length > 1 && (
          <Button onClick={() => {
            setPosition((position + 1) % matches.length);
            requestAnimationFrame(() => result.current?.scrollIntoView({ block: "center" }));
          }}>
            Next
          </Button>
        )}
      </div>
      <p className="whitespace-pre-wrap">
        {start === undefined ? (
          text
        ) : (
          <>
            {text.slice(0, start)}
            <mark key={start} ref={result}>{text.slice(start, start + query.length)}</mark>
            {text.slice(start + query.length)}
          </>
        )}
      </p>
    </>
  );
}
