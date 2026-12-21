import { Artwork } from "@/components/artwork";
import { Editorial } from "@/components/editorial";
export default function ContactPage() {
  return (
    <Editorial>
      <div className="story">
        <div>
          <small className="kicker">Support</small>
          <div className="mx-auto max-w-3xl">
            <h1 className="mt-16 font-serif text-4xl font-semibold">Contact</h1>
            <p className="mt-6 text-base leading-7 text-muted-foreground">
              Have a question or want to share feedback? Email us at{" "}
              <a href="mailto:hello@documind.example">hello@documind.example</a>{" "}
              and our team will get back to you.
            </p>
          </div>
        </div>
        <Artwork kind="mail" />
      </div>
    </Editorial>
  );
}
