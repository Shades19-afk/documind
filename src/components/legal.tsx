"use client";
import { useState, useEffect } from "react";
import { Editorial } from "./editorial";
import { Artwork } from "./artwork";
export function Legal({
  title,
  label,
  first,
  last,
}: {
  title: string;
  label: string;
  first: string;
  last: string;
}) {
  const [active, set] = useState("use");
  useEffect(() => {
    function update() {
      set(location.hash === "#publication" ? "publication" : "use");
    }
    update();
    window.addEventListener("hashchange", update);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) set(e.target.id);
      },
      { rootMargin: "-8% 0px -68%" },
    );
    document
      .querySelectorAll(".legal section")
      .forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", update);
    };
  }, []);
  return (
    <Editorial>
      <div className="legal">
        <nav aria-label="Contents">
          <small className="kicker">On this page</small>
          <a
            aria-current={active === "use" ? "location" : undefined}
            href="#use"
          >
            {label}
          </a>
          <a
            aria-current={active === "publication" ? "location" : undefined}
            href="#publication"
          >
            Publication
          </a>
          <Artwork kind="summary" />
        </nav>
        <article>
          <h1>{title}</h1>
          <section id="use">
            <h2>{label}</h2>
            <p>{first}</p>
          </section>
          <section id="publication">
            <h2>Publication</h2>
            <p>{last}</p>
          </section>
        </article>
      </div>
    </Editorial>
  );
}
