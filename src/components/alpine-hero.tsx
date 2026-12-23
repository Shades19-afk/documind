"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AlpinePrint, GeologyPrint, MigrationPrint } from "./alpine-print";
import "./alpine-hero.css";

const journals = [
  {
    theme: "ecology",
    subject: "Ecology",
    title: "The Alpine Forest",
    illustration: AlpinePrint,
    caption: "Pinus cembra",
    figure: "Fig. 1",
    body: "Above the forest floor, every branch tells a story. DocuMind brings the central ideas of lengthy documents into a clear, readable summary.",
    output: "Summary",
  },
  {
    theme: "geology",
    subject: "Geology",
    title: "Beneath the Mountains",
    illustration: GeologyPrint,
    caption: "Strata alpina",
    figure: "Fig. 2",
    body: "Every mountain is built from layers. DocuMind organizes complex information into structured notes, important concepts and supporting details.",
    output: "Notes",
  },
  {
    theme: "cognition",
    subject: "Cognition",
    title: "The Art of Remembering",
    illustration: MigrationPrint,
    caption: "Via migratoria",
    figure: "Fig. 3",
    body: "Like birds returning along familiar routes, revisiting knowledge strengthens understanding. DocuMind turns important concepts into flashcards.",
    output: "Flashcards",
  },
] as const;

const examples = {
  Summary: {
    journal: 0,
    label: "Summary",
    text: <>See the <mark>bigger picture.</mark> Understand the essential ideas without losing their meaning.</>,
  },
  Notes: {
    journal: 1,
    label: "Study notes",
    text: <>Break complex subjects into <mark>organized, searchable notes</mark> you can revisit anytime.</>,
  },
  "Key points": {
    journal: 1,
    label: "Key points",
    text: <>Identify the <mark>important concepts</mark> and supporting details in every layer of a document.</>,
  },
  Flashcards: {
    journal: 2,
    label: "Flashcards",
    text: <>Turn what you read into <mark>questions you can practise</mark> and remember.</>,
  },
} as const;

type Output = keyof typeof examples;
type Direction = 1 | -1;

const duration = 880;
const placement = [
  "translate3d(0%, 0%, 0px) rotate(5deg) rotateY(0deg) scale(1)",
  "translate3d(-7%, 5%, 0px) rotate(-3deg) rotateY(0deg) scale(.97)",
  "translate3d(-13%, 10%, 0px) rotate(-10deg) rotateY(0deg) scale(.94)",
];
const wrap = (index: number) => (index + journals.length) % journals.length;
const slotOf = (index: number, front: number) => wrap(index - front);

function shuffleFrames(slot: number, travel: number): Keyframe[] {
  if (slot === 0) {
    return [
      { transform: placement[0], offset: 0, easing: "ease-out" },
      { transform: "translate3d(1%, -4%, 24px) rotate(3deg) rotateY(0deg) scale(1.035)", offset: .15, easing: "cubic-bezier(.4,0,.25,1)" },
      { transform: `translate3d(${travel * .64}%, -3%, 8px) rotate(9deg) rotateY(38deg) scale(1.01)`, offset: .30, easing: "ease-in-out" },
      { transform: `translate3d(${travel}%, -1%, 0px) rotate(13deg) rotateY(62deg) scale(.98)`, offset: .45, easing: "ease-in-out" },
      { transform: `translate3d(${travel}%, 1%, 0px) rotate(12deg) rotateY(62deg) scale(.95)`, offset: .56, easing: "cubic-bezier(.2,.65,.25,1)" },
      { transform: "translate3d(-15%, 12%, 0px) rotate(-11deg) rotateY(0deg) scale(.94)", offset: .90, easing: "ease-out" },
      { transform: placement[2], offset: 1 },
    ];
  }
  const end = slot - 1;
  return [
    { transform: placement[slot], offset: 0 },
    { transform: placement[slot], offset: .15, easing: "cubic-bezier(.2,.55,.3,1)" },
    { transform: slot === 1 ? "translate3d(-3%, 1%, 0px) rotate(2deg) rotateY(0deg) scale(.99)" : placement[1], offset: .56, easing: "ease-out" },
    { transform: placement[end], offset: .92 },
    { transform: placement[end], offset: 1 },
  ];
}

function availableTravel(card: HTMLDivElement) {
  const stack = card.offsetParent!.getBoundingClientRect();
  const right = document.documentElement.clientWidth - 12;
  // Reserve space for the projected width and corners during the rightward turn.
  const center = stack.left + card.offsetLeft + card.offsetWidth / 2;
  return Math.min(78, Math.max(0, 100 * (right - center) / card.offsetWidth - 38));
}

export function AlpineHero() {
  const [active, setActive] = useState(0);
  const [output, setOutput] = useState<Output>("Summary");
  const [busy, setBusy] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const annotation = useRef<HTMLDivElement>(null);
  const locked = useRef(false);
  const animations = useRef<Animation[]>([]);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => () => {
    if (switchTimer.current !== null) clearTimeout(switchTimer.current);
    animations.current.forEach(animation => animation.cancel());
  }, []);

  async function shuffle(direction: Direction, choice?: Output) {
    if (locked.current) return;
    const next = wrap(active + direction);
    const nextOutput = choice ?? journals[next].output;
    setInteracted(true);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !cards.current[active]?.animate) {
      setActive(next);
      setOutput(nextOutput);
      return;
    }

    locked.current = true;
    setBusy(true);
    const front = cards.current[active]!;
    // The perspective turn makes room for the paper while keeping its right
    // edge inside the viewport.
    const travel = availableTravel(front);
    const running: Animation[] = [];
    const reverse = direction === -1;
    const initialFront = reverse ? next : active;
    const timing: KeyframeAnimationOptions = { duration, fill: "both", direction: reverse ? "reverse" : "normal" };
    cards.current.forEach((card, index) => {
      if (!card) return;
      const slot = slotOf(index, initialFront);
      const end = slot === 0 ? 2 : slot - 1;
      running.push(card.animate(shuffleFrames(slot, travel), timing));
      running.push(card.animate([
        { zIndex: 3 - slot, offset: 0, easing: "steps(1, end)" },
        { zIndex: 3 - end, offset: .51 },
        { zIndex: 3 - end, offset: 1 },
      ], timing));
    });
    if (annotation.current) {
      running.push(annotation.current.animate([
        { opacity: 1, translate: "0 0", offset: 0 },
        { opacity: 1, translate: "0 0", offset: .25 },
        { opacity: 0, translate: "0 7px" },
      ], { duration: duration * .5, fill: "forwards", easing: "ease-in-out" }));
    }
    animations.current = running;
    switchTimer.current = setTimeout(() => {
      setOutput(nextOutput);
      switchTimer.current = null;
    }, duration * .52);

    try {
      await Promise.all(running.map(animation => animation.finished));
      flushSync(() => {
        setActive(next);
        setOutput(nextOutput);
        setBusy(false);
      });
      running.forEach(animation => animation.cancel());
    } catch {
      // Navigation can unmount the carousel before a shuffle finishes.
    } finally {
      if (switchTimer.current !== null) clearTimeout(switchTimer.current);
      switchTimer.current = null;
      animations.current = [];
      locked.current = false;
    }
  }

  async function selectOutput(choice: Output) {
    if (locked.current) return;
    setInteracted(true);
    const journal = examples[choice].journal;
    if (journal === active) {
      if (choice === output) return;
      if (annotation.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        locked.current = true;
        setBusy(true);
        const fade = annotation.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
        animations.current = [fade];
        try {
          await fade.finished;
          flushSync(() => { setOutput(choice); setBusy(false); });
          fade.cancel();
        } catch {
          // The carousel may have been unmounted during the transition.
        } finally {
          animations.current = [];
          locked.current = false;
        }
        return;
      }
      setOutput(choice);
    } else {
      void shuffle(wrap(active + 1) === journal ? 1 : -1, choice);
    }
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      void shuffle(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  return (
    <div className="hero-demo journal-carousel" role="region" aria-roledescription="carousel" aria-label="Field studies journals" onKeyDown={handleKey} data-active-card={journals[active].theme} data-shuffling={busy}>
      <div
        className="art journal-art"
        onPointerMove={event => {
          if (event.pointerType !== "mouse" || locked.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--paper-x", `${(event.clientX - rect.left - rect.width / 2) / 65}px`);
          event.currentTarget.style.setProperty("--paper-y", `${(event.clientY - rect.top - rect.height / 2) / 65}px`);
        }}
        onPointerLeave={event => {
          event.currentTarget.style.setProperty("--paper-x", "0px");
          event.currentTarget.style.setProperty("--paper-y", "0px");
        }}
        onTouchStart={event => {
          suppressClick.current = false;
          const point = event.touches[0];
          touchStart.current = { x: point.clientX, y: point.clientY };
        }}
        onTouchEnd={event => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - start.x;
          const dy = point.clientY - start.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            suppressClick.current = true;
            void shuffle(dx < 0 ? 1 : -1);
          }
        }}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <div className="journal-stack">
          {journals.map((journal, index) => {
            const slot = slotOf(index, active);
            const Illustration = journal.illustration;
            return (
              <div key={journal.theme} ref={element => { cards.current[index] = element; }} className={`journal-card journal-${journal.theme}`} data-slot={slot} style={{ transform: placement[slot], zIndex: 3 - slot }} aria-hidden={slot !== 0}>
                <div className="field-sheet journal-sheet">
                  <div className="plate-imprint">Field studies <span>{journal.subject}</span></div>
                  <h2>{journal.title}</h2>
                  <Illustration />
                  <div className="plate-caption"><i>{journal.caption}</i><span>{journal.figure}</span></div>
                  <p className="field-excerpt">{journal.body}</p>
                </div>
                <span className="journal-bookmark" aria-hidden="true" />
              </div>
            );
          })}
          <button
            type="button"
            className="journal-grab"
            aria-label={`Shuffle ${journals[active].title} to the back`}
            aria-disabled={busy}
            onPointerDown={event => { if (event.pointerType === "mouse") suppressClick.current = false; }}
            onClick={event => {
              if (!suppressClick.current || event.detail === 0) void shuffle(1);
              suppressClick.current = false;
            }}
          />
        </div>
        <div className={`slip journal-slip journal-${journals[examples[output].journal].theme}`} key={output} ref={annotation} aria-live="polite" aria-atomic="true">
          <div className="annotation-content">
            <strong>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 10h14M3 15h18M3 20h10" /></svg>
              {examples[output].label}
            </strong>
            <p>{examples[output].text}</p>
          </div>
        </div>
        <div className="journal-navigation">
          <span className="shuffle-hint" data-hidden={interacted}>Click to shuffle</span>
          <div className="journal-controls">
            <button type="button" aria-label="Previous journal" aria-disabled={busy} onClick={() => void shuffle(-1)}><ChevronLeft size={16} aria-hidden="true" /></button>
            <span className="journal-position" aria-live="polite" aria-atomic="true">{String(active + 1).padStart(2, "0")} <span>/</span> 03</span>
            <button type="button" aria-label="Next journal" aria-disabled={busy} onClick={() => void shuffle(1)}><ChevronRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      <div className="hero-outputs" role="group" aria-label="Preview study materials">
        {(Object.keys(examples) as Output[]).map(name => <button key={name} type="button" aria-pressed={name === output} aria-disabled={busy} onClick={() => selectOutput(name)}>{name}</button>)}
      </div>
    </div>
  );
}
