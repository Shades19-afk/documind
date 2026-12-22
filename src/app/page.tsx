import { Masthead, Footer } from "@/components/editorial";
import Link from "next/link";
import "./paper.css";

export default function DocuMindLanding() {
  return (
    <div className="dm" id="top">
      <Masthead />
      <main id="product">
        <section className="wrap intro">
          <div className="copy">
            <h1>
              Read less.
              <br />
              <em>Know more.</em>
            </h1>
            <p>
              Turn long PDFs into clear summaries, study notes, and flashcards
              you can study from.
            </p>
            <div className="actions">
              <Link href="/dashboard#upload-center" className="btn primary">
                <svg viewBox="0 0 24 24">
                  <path d="M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5" />
                </svg>
                Upload a PDF
              </Link>
              <a className="sample" href="#example">
                <svg viewBox="0 0 24 24">
                  <path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14" />
                </svg>
                View example
              </a>
            </div>
          </div>
          <div className="art" aria-hidden="true">
            <div className="stack"></div>
            <div className="slip">
              <strong>
                <svg viewBox="0 0 24 24">
                  <path d="M3 5h18M3 10h14M3 15h18M3 20h10" />
                </svg>
                Summary
              </strong>
              <p>
                At the tree line, <mark>wind and cold</mark> shape how alpine
                forests grow.
              </p>
            </div>
          </div>
        </section>
        <section className="demo" id="example">
          <div className="wrap">
            <div className="rail">
              <input id="sum" type="radio" name="output" defaultChecked />
              <label htmlFor="sum">
                <svg viewBox="0 0 24 24">
                  <path d="M5 2h10l4 4v16H5zM14 2v5h5M8 11h8m-8 4h8m-8 4h5" />
                </svg>
                Summaries
              </label>
              <input id="notes" type="radio" name="output" />
              <label htmlFor="notes">
                <svg viewBox="0 0 24 24">
                  <path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1" />
                </svg>
                Key points
              </label>
              <input id="cards" type="radio" name="output" />
              <label htmlFor="cards">
                <svg viewBox="0 0 24 24">
                  <path d="M5 8h17v13H5zM2 16V5l16-3" />
                </svg>
                Flashcards
              </label>
              <input id="export" type="radio" name="output" />
              <label htmlFor="export">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5" />
                </svg>
                Export
              </label>
            </div>
            <div className="paper">
              <div>
                <small>Sample document</small>
                <h2>The Alpine Forest</h2>
                <p>Field studies · Ecology</p>
              </div>
              <article className="summary">
                <h3>Summary</h3>
                <p>
                  Cold temperatures limit growth at high elevations. Exposed
                  trees grow close to the ground, where snow shelters their
                  branches from winter winds. In protected hollows, the same
                  species can grow upright.
                </p>
              </article>
              <article className="notes">
                <h3>Key points</h3>
                <ul>
                  <li>Cold limits tree growth near the tree line.</li>
                  <li>Snow shields low branches from harsh winds.</li>
                  <li>Shelter can change the shape of a tree.</li>
                </ul>
              </article>
              <article className="cards">
                <h3>Flashcards</h3>
                <details>
                  <summary>How does snow protect low branches?</summary>It
                  covers them, reducing exposure to wind.
                </details>
                <details>
                  <summary>Where can trees grow upright?</summary>In hollows
                  sheltered from the wind.
                </details>
              </article>
              <article className="export">
                <h3>Take your notes with you</h3>
                <p>Save the sample summary and key points as a text file.</p>
                <a
                  className="btn"
                  download="Alpine-forest.txt"
                  href="/alpine.txt"
                >
                  Download sample
                </a>
              </article>
            </div>
          </div>
        </section>
        <section className="workflow">
          <div className="wrap">
            <div>
              <h2>How it works</h2>
              <Link href="/how-it-works">Explore the workflow →</Link>
            </div>
            <div>
              <p>
                Upload a PDF. Review its summary alongside the extracted text,
                then revisit key ideas with flashcards or export your notes.
              </p>
              <Link href="/privacy">How we handle your documents →</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
