import { Editorial } from "@/components/editorial";
import { Artwork } from "@/components/artwork";
import Link from "next/link";
export default function About() {
  return (
    <Editorial>
      <div className="story">
        <div>
          <small className="kicker">About DocuMind</small>
          <h1>A calmer way to read.</h1>
          <p>
            DocuMind helps people turn long contracts, research papers and
            reports into clear working knowledge.
          </p>
          <Link href="/how-it-works">See how it works →</Link>
        </div>
        <Artwork kind="books" />
      </div>
      <div className="closing">
        <Artwork kind="notes" />
        <div>
          <h2>Keep the source in sight.</h2>
          <p>
            Start with the main ideas. When a detail matters, read the original
            passage beside your notes.
          </p>
          <Link href="/how-it-works#compare">Compare a sample →</Link>
        </div>
      </div>
    </Editorial>
  );
}
