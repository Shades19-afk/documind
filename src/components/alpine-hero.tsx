"use client";

import { useState } from "react";
import { AlpinePrint } from "./alpine-print";

const examples = {
  Summary: <>At the tree line, <mark>wind and cold</mark> shape how alpine forests grow.</>,
  Notes: <>Field note — compare exposed slopes with protected hollows.</>,
  "Key points": <>Cold limits growth. <mark>Snow shelters branches</mark> from winter winds.</>,
  Flashcards: <>What protects low branches? <mark>Snow cover.</mark></>,
};
type Output = keyof typeof examples;

export function AlpineHero() {
  const [output, setOutput] = useState<Output>("Summary");
  return <div className="hero-demo">
    <div className="art" onPointerMove={(e) => {
      if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--paper-x", `${(e.clientX - rect.left - rect.width / 2) / 65}px`);
      e.currentTarget.style.setProperty("--paper-y", `${(e.clientY - rect.top - rect.height / 2) / 65}px`);
    }} onPointerLeave={(e) => {
      e.currentTarget.style.setProperty("--paper-x", "0px");
      e.currentTarget.style.setProperty("--paper-y", "0px");
    }}>
      <div className="hero-paper back" aria-hidden="true" />
      <div className="hero-paper middle" aria-hidden="true" />
      <div className="study-leaves" aria-hidden="true">
        {(Object.keys(examples) as Output[]).map(name => <div key={name}><b>{name}</b><p>{examples[name]}</p></div>)}
      </div>
      <div className="field-sheet">
        <div className="plate-imprint">Field studies <span>Ecology</span></div>
        <h2>The Alpine Forest</h2>
        <AlpinePrint />
        <div className="plate-caption"><i>Pinus cembra</i><span>Fig. 1</span></div>
        <div className="field-excerpt">At the upper tree line, wind and cold shape the forest. In sheltered hollows, snow protects the youngest branches.</div>
      </div>
      <i className="hero-bookmark" aria-hidden="true" />
      <div className="slip" key={output} aria-live="polite">
        <strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 10h14M3 15h18M3 20h10" /></svg>{output}</strong>
        <p>{examples[output]}</p>
      </div>
    </div>
    <div className="hero-outputs" aria-label="Preview study materials">
      {(Object.keys(examples) as Output[]).map((name) => <button key={name} type="button" aria-pressed={name === output} onClick={() => setOutput(name)}>{name}</button>)}
    </div>
  </div>;
}
