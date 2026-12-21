import { Artwork } from "@/components/artwork";
import { Editorial } from "@/components/editorial";
import Link from "next/link";
export default function TestimonialsPage() {
  return (
    <Editorial>
      <div className="story">
        <div>
          <small className="kicker">Community</small>
          <div className="mx-auto max-w-3xl">
            <h1>Reader stories</h1>
            <p>
              No reader stories have been published yet.{" "}
              <Link href="/contact">Share your experience</Link> or{" "}
              <Link href="/#example">try the sample document</Link>.
            </p>
          </div>
        </div>
        <Artwork kind="cards" />
      </div>
    </Editorial>
  );
}
