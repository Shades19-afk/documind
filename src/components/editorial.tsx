import Link from "next/link";
import { EditorialActions } from "./editorial-actions";
import { ThemeToggle } from "./theme";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        <path
          fill="#bd4826"
          d="M2 3l10 4v25L2 28zm13 5 9-5v24l-9 5zm12 0 7-4v24l-7 4z"
        />
      </svg>
      DocuMind
    </Link>
  );
}
export function Masthead() {
  return (
    <header className="mast">
      <div className="wrap bar">
        <Brand />
        <nav aria-label="Main">
          <Link href="/#example">Product</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/support">Support DocuMind</Link>
        </nav>
        <div className="mast-actions"><ThemeToggle /><EditorialActions /></div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="wrap">
      <b>© 2026 DocuMind</b>
      {Object.entries({
        "how-it-works": "How it works",
        support: "Support DocuMind",
        faq: "FAQ",
        about: "About",
        testimonials: "Reader stories",
        contact: "Contact",
        privacy: "Privacy",
        terms: "Terms",
      }).map(([path, title]) => (
        <Link key={path} href={"/" + path}>
          {title}
        </Link>
      ))}
    </footer>
  );
}
export function Editorial({ children }: { children: React.ReactNode }) {
  return (
    <div className="publication">
      <Masthead />
      <main className="wrap essay">{children}</main>
      <Footer />
    </div>
  );
}
