"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  UploadCloud,
  Download,
  ScanText,
  BookOpen,
  Layers,
} from "lucide-react";
import { Editorial } from "@/components/editorial";
import { Artwork } from "@/components/artwork";
const steps = [
  [
    "Upload your document",
    "Choose a PDF or drag several files into your workspace. Review the names and sizes before uploading.",
  ],
  [
    "Process and organize",
    "DocuMind extracts the text and divides it into sections. Follow each file’s status in your library.",
  ],
  [
    "Understand the key ideas",
    "Read the summary beside the source. Search the extracted text to check a detail in context.",
  ],
  [
    "Study and export",
    "Test your recall with flashcards. Save notes as Markdown, plain text or JSON.",
  ],
];
const labels = ["Summary", "Key points", "Notes", "Flashcards"];
function Paper() {
  return (
    <div className="specimen">
      <small>Field studies / Ecology</small>
      <h3>The Alpine Forest</h3>
      <div className="landscape" />
      <p>
        Near the upper limit of the forest, <mark>wind and cold</mark> shape the
        way trees grow. On exposed ridges, shoots extend just above the soil. In
        nearby hollows, trees of the same species can grow upright.
      </p>
      <p>
        Snow collects around low branches, insulating them through winter.{" "}
        <mark>Sheltered sites</mark> allow more vertical growth, even at a
        similar elevation.
      </p>
    </div>
  );
}
function Output({ tab }: { tab: number }) {
  const [flip, set] = useState(false);
  return (
    <motion.div
      className="sample-out"
      key={tab}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <small>Sample · {labels[tab]}</small>
      {tab === 0 ? (
        <>
          <h3>Life at the tree line</h3>
          <p>
            Cold limits growth at high elevations. Snow shelters low branches,
            while trees in protected hollows can grow upright.
          </p>
        </>
      ) : tab === 1 ? (
        <ul>
          <li>Wind changes tree shape.</li>
          <li>Snow protects branches.</li>
          <li>Shelter allows taller growth.</li>
        </ul>
      ) : tab === 2 ? (
        <>
          <h3>Compare habitats</h3>
          <p>
            <b>Exposed ridge</b> — low, spreading branches.
          </p>
          <p>
            <b>Sheltered hollow</b> — upright growth at the same elevation.
          </p>
        </>
      ) : (
        <button
          className="sample-card"
          aria-expanded={flip}
          onClick={() => set(!flip)}
        >
          <b>How does snow help low branches?</b>
          {flip && <span>It insulates them against winter winds.</span>}
          <em>{flip ? "Hide" : "Reveal"} answer</em>
        </button>
      )}
    </motion.div>
  );
}
function Tabs() {
  const [tab, choose] = useState(0);
  return (
    <div className="sample-tabs">
      <div>
        {labels.map((label, i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            onClick={() => choose(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <Output tab={tab} />
    </div>
  );
}
export default function Tour() {
  const [step, set] = useState(0),
    [hero, show] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nodes = rail.current?.querySelectorAll("button");
    if (!nodes) return;
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      const inset = Math.round(innerHeight * 0.46);
      observer = new IntersectionObserver(
        (entries) => {
          if (!matchMedia("(min-width: 801px)").matches) return;
          for (const item of entries)
            if (item.isIntersecting)
              set(Number((item.target as HTMLElement).dataset.index));
        },
        { rootMargin: "-" + inset + "px 0px -" + inset + "px 0px" },
      );
      nodes?.forEach((node) => observer.observe(node));
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);
  return (
    <Editorial>
      <MotionConfig reducedMotion="user">
        <div className="tour">
          <section className="intro-tour">
            <div>
              <small className="kicker">Product walkthrough</small>
              <h1>How it works</h1>
              <p>
                Turn one PDF into a summary, study notes and flashcards. Keep
                the source close while you read.
              </p>
              <div className="actions">
                <Link className="btn" href="/dashboard">
                  Try DocuMind <ArrowRight />
                </Link>
                <a href="#compare">Explore example ↓</a>
              </div>
            </div>
            <div className="transformer">
              <Paper />
              <div className="floating">
                <Output key={hero} tab={hero} />
              </div>
              <div className="choose-demo">
                {[0, 1, 3].map((i) => (
                  <button
                    key={i}
                    aria-pressed={hero === i}
                    onClick={() => show(i)}
                  >
                    {labels[i]}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="walk">
            <div ref={rail}>
              <small className="kicker">From PDF to study session</small>
              {steps.map(([name, text], i) => (
                <button
                  key={name}
                  data-index={i}
                  aria-pressed={step === i}
                  onClick={() => set(i)}
                >
                  <span>0{i + 1}</span>
                  <strong>{name}</strong>
                  <p>{text}</p>
                </button>
              ))}
            </div>
            <div className="sticky-demo">
              <div className="demo-window">
                <small>
                  {[UploadCloud, ScanText, BookOpen, Layers].map(
                    (Icon, i) => step === i && <Icon key={i} />,
                  )}{" "}
                  Sample workspace /{" "}
                  {["Upload", "Processing", "Summary", "Study"][step]}
                </small>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {step === 0 ? (
                    <div className="demo-upload">
                      <Artwork kind="upload" />
                      <b>The Alpine Forest.pdf</b>
                      <p>PDF selected · Ready to upload</p>
                    </div>
                  ) : step === 1 ? (
                    <>
                      <Artwork kind="scan" />
                      <b>Extracting text</b>
                      <p>
                        Near the upper limit of the forest,{" "}
                        <mark>wind and cold</mark> shape the way trees grow.
                      </p>
                    </>
                  ) : step === 2 ? (
                    <>
                      <Output tab={0} />
                      <b>Key idea</b>
                      <p>Compare exposed ridges with sheltered hollows.</p>
                    </>
                  ) : (
                    <>
                      <Output tab={3} />
                      <a download href="/alpine.txt">
                        <Download /> Download sample notes
                      </a>
                    </>
                  )}
                </motion.div>
              </div>
            </div>
          </section>
          <section className="before" id="compare">
            <small className="kicker">Before & after · Sample document</small>
            <h2>One paper, four ways to review.</h2>
            <div>
              <div>
                <h3>Original document</h3>
                <Paper />
              </div>
              <div>
                <h3>DocuMind output</h3>
                <Tabs />
              </div>
            </div>
          </section>
          <section className="closing">
            <Artwork kind="cards" />
            <div>
              <h2>What’s on your reading list?</h2>
              <Link className="btn" href="/dashboard">
                Try your own PDF <ArrowRight />
              </Link>
            </div>
          </section>
        </div>
      </MotionConfig>
    </Editorial>
  );
}
