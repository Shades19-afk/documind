import { AlpinePrint } from "@/components/alpine-print";
import { Brand } from "@/components/editorial";
import { ThemeToggle } from "@/components/theme";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="account">
      <aside>
        <Brand />
        <div className="auth-landscape"><AlpinePrint /></div>
        <p>
          Read less.
          <br />
          <em>Know more.</em>
        </p>
      </aside>
      <div className="auth-theme"><ThemeToggle /></div>
      {children}
    </main>
  );
}
