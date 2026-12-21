"use client";
import { useState } from "react";
import { Editorial } from "@/components/editorial";
import { Artwork } from "@/components/artwork";
import Link from "next/link";
const sections = [
  [
    "Documents",
    [
      "What can I upload?",
      "Choose one or more PDFs up to 25 MB each. You can remove a file before starting the upload.",
    ],
    [
      "How long does processing take?",
      "Processing times vary based on document size. Check My documents for the current status.",
    ],
  ],
  [
    "Reading and study",
    [
      "How do I find a passage?",
      "Open the document and choose Reading or Split when extracted text is available. Enter a phrase and select Show match.",
    ],
    [
      "How do I save my study notes?",
      "Open a document, choose Markdown, plain text or JSON, then select Export.",
    ],
  ],
  [
    "Account",
    [
      "Is DocuMind secure?",
      "Your documents are protected with access controls and encryption. See Privacy for details.",
    ],
    [
      "How do I sign out?",
      "Open your account menu in the workspace and choose Sign out.",
    ],
  ],
] as const;
export default function FAQ() {
  const [search, set] = useState("");
  const results = sections.map(([category, ...items]) => ({
    category,
    items: items.filter((item) =>
      (category + " " + item.join(" "))
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    ),
  }));
  return (
    <Editorial>
      <div className="help-grid">
        <div>
          <small className="kicker">Help center</small>
          <h1>Frequently asked questions</h1>
          <input
            type="search"
            aria-label="Search questions"
            placeholder="Search questions"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
          <Artwork kind="notes" />
          <Link href="/contact">Contact support →</Link>
        </div>
        <div>
          {results.map(
            ({ category, items }) =>
              items.length > 0 && (
                <section key={category}>
                  <h2>{category}</h2>
                  {items.map(([q, a]) => (
                    <details key={q}>
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                </section>
              ),
          )}
          {!results.some((r) => r.items.length) && (
            <button className="btn" onClick={() => set("")}>
              No matches · Clear search
            </button>
          )}
        </div>
      </div>
    </Editorial>
  );
}
