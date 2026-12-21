import { Artwork } from "@/components/artwork";
import { Brand } from "@/components/editorial";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="account">
      <aside>
        <Brand />
        <Artwork kind="books" />
        <p>
          Read less.
          <br />
          <em>Know more.</em>
        </p>
      </aside>
      {children}
    </main>
  );
}
