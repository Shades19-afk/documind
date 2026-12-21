import { Artwork } from "@/components/artwork";
import { Editorial } from "@/components/editorial";
import Link from "next/link";
export default function Missing() {
  return (
    <Editorial>
      <div className="story">
        <div>
          <small className="kicker">404</small>
          <h1>Page not found</h1>
          <Link href="/">Return home →</Link>
        </div>
        <Artwork kind="error" />
      </div>
    </Editorial>
  );
}
