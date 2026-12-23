"use client";
import { ThemeToggle } from "./theme";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig, motion, LayoutGroup } from "framer-motion";
import {
  Menu,
  PanelLeft,
  Plus,
  Library,
  LayoutDashboard,
  CircleHelp,
  Heart,
  Mail,
  X,
  Search,
  FileText,
  ChevronRight,
} from "lucide-react";
import { Brand } from "./editorial";
import { UserMenu } from "./auth/user-menu";
import type { ProcessedDocument as Doc } from "@/lib/processing-client";
export const docLink = (doc: Doc) =>
  "/documents?id=" + encodeURIComponent(doc.id);
export function Workspace({
  title,
  documents,
  children,
  onSearch,
}: {
  title: string;
  documents: Doc[];
  children: ReactNode;
  onSearch?: (query: string) => void;
}) {
  const pathname = usePathname(),
    router = useRouter();
  const drawer = useRef<HTMLDialogElement>(null),
    search = useRef<HTMLInputElement>(null);
  const [collapsed, toggle] = useState(false),
    [query, setQuery] = useState(""),
    [show, setShow] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const recent = [...documents]
    .sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt))
    .slice(0, 3);
  const results = documents
    .filter((d) =>
      [d.filename, d.summary, d.status]
        .join(" ")
        .toLowerCase()
        .includes(deferredQuery.trim().toLowerCase()),
    )
    .slice(0, 5);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !drawer.current?.open &&
        search.current?.offsetParent
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  function navigation(id: string) {
    return (
      <LayoutGroup id={id}>
        <Brand />
        <nav aria-label="Workspace" onClick={() => drawer.current?.close()}>
          <Link
            onClick={(e) => {
              if (pathname === "/dashboard") {
                e.preventDefault();
                document
                  .getElementById("upload-center")
                  ?.scrollIntoView({ block: "center" });
                document
                  .querySelector<HTMLInputElement>("#upload-center input")
                  ?.click();
              }
            }}
            className="new-file"
            aria-label="New upload"
            title="New upload"
            href="/dashboard#upload-center"
          >
            <Plus />
            <span>New upload</span>
          </Link>
          <small>Workspace</small>
          {(
            [
              ["/dashboard", "Dashboard", LayoutDashboard],
              ["/documents?tab=all", "My Library", Library],
            ] as const
          ).map(([url, label, Icon]) => {
            const active =
              label === "Dashboard"
                ? pathname === "/dashboard"
                : pathname === "/documents";
            return (
              <Link
                key={url}
                title={label}
                aria-label={label}
                href={url}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <motion.i
                    layoutId="current"
                    transition={{ duration: 0.18 }}
                  />
                )}
                <Icon />
                <span>{label}</span>
              </Link>
            );
          })}
          {!!recent.length && (
            <div className="recents">
              <small>Recent documents</small>
              {recent.map((doc) => (
                <Link href={docLink(doc)} key={doc.id} title={doc.filename}>
                  <FileText />
                  <span>{doc.filename}</span>
                </Link>
              ))}
            </div>
          )}
          <div className="support">
            <Link
              title="Support DocuMind"
              aria-label="Support DocuMind"
              href="/support"
            >
              <Heart />
              <span>Support DocuMind</span>
            </Link>
            <Link title="Help" aria-label="Help" href="/faq">
              <CircleHelp />
              <span>Help center</span>
            </Link>
            <Link
              title="Contact support"
              aria-label="Contact support"
              href="/contact"
            >
              <Mail />
              <span>Contact support</span>
            </Link>
          </div>
        </nav>
        <UserMenu bottom />
      </LayoutGroup>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className={"studio" + (collapsed ? " narrow" : "")}>
        <aside>{navigation("rail")}</aside>
        <dialog ref={drawer} aria-label="Navigation">
          <button
            className="close"
            aria-label="Close navigation"
            title="Close navigation"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          {navigation("drawer")}
        </dialog>
        <div className="min-w-0">
          <header>
            <button
              className="desktop"
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              aria-expanded={!collapsed}
              onClick={() => toggle(!collapsed)}
            >
              <PanelLeft />
            </button>
            <button
              className="mobile"
              title="Open navigation"
              aria-label="Open navigation"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu />
            </button>
            <div className="crumb">
              <Link href={title === "Dashboard" ? "/dashboard" : "/documents"}>
                {title === "Dashboard" ? "Workspace" : "Library"}
              </Link>
              <ChevronRight />
              {title}
            </div>
            <form
              role="search"
              className="finder"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setShow(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShow(false);
                  search.current?.blur();
                }
              }}
              onSubmit={(e) => {
                e.preventDefault();
                setShow(false);
                router.push(
                  "/documents?tab=all&q=" + encodeURIComponent(query.trim()),
                );
              }}
            >
              <Search />
              <input
                aria-label="Search all documents"
                ref={search}
                value={query}
                placeholder="Search documents"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShow(true);
                  onSearch?.(e.target.value);
                }}
                onFocus={() => setShow(true)}
              />
              <kbd>Ctrl K</kbd>
              {show && (
                <section>
                  <small>{query ? "Results" : "Documents"}</small>
                  {results.map((d) => (
                    <Link
                      onClick={() => {
                        setShow(false);
                        setQuery("");
                      }}
                      key={d.id}
                      href={docLink(d)}
                    >
                      <FileText />
                      {d.filename}
                    </Link>
                  ))}
                  {!results.length && <p>No documents found</p>}
                  <button>View library results →</button>
                </section>
              )}
            </form>
            <ThemeToggle />
          </header>
          <main>{children}</main>
        </div>
      </div>
    </MotionConfig>
  );
}
