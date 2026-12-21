"use client";
import { Artwork } from "@/components/artwork";
import { Editorial } from "@/components/editorial";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Editorial>
      <div className="story">
        <div>
          <small className="kicker">Page error</small>
          <h1>We couldn’t open this page.</h1>
          <button className="btn" onClick={reset}>
            Try again
          </button>
        </div>
        <Artwork kind="error" />
      </div>
    </Editorial>
  );
}
