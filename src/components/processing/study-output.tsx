import { useState, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import type { ProcessedDocument, Flashcard } from "@/lib/processing-client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

function Deck({ cards }: { cards: Flashcard[] }) {
  const [index, set] = useState(0),
    [revealed, flip] = useState(false);
  const current = Math.min(index, cards.length - 1);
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
        className="face"
        aria-expanded={revealed}
        onClick={() => flip(!revealed)}
      >
        <strong key={current}>{cards[current].front}</strong>
        {revealed && <span>{cards[current].back}</span>}
        <small>{revealed ? "Hide" : "Reveal"} answer</small>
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
  const [mode, change] = useState("Study");
  const source = output["Extracted text"];
  const reading = !!source && mode === "Reading";
  const split = !!source && mode === "Split";
  const active = reading
      ? "Extracted text"
      : output[selected]
        ? selected
        : "Summary",
    content = output[active];
  return (
    <>
      <div className="reading-bar">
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
      <div className={split ? "spread" : "single"}>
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
          <Button onClick={() => setPosition((position + 1) % matches.length)}>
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
            <mark ref={result}>{text.slice(start, start + query.length)}</mark>
            {text.slice(start + query.length)}
          </>
        )}
      </p>
    </>
  );
}
