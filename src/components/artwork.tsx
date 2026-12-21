import { useId } from "react";
type Kind =
  | "books"
  | "upload"
  | "scan"
  | "notes"
  | "summary"
  | "cards"
  | "empty"
  | "error"
  | "mail";
export function Artwork({ kind }: { kind: Kind }) {
  const id = useId(),
    books = kind === "books",
    folder = kind === "upload" || kind === "empty";
  return (
    <svg
      className={"artwork " + kind}
      aria-hidden="true"
      viewBox="0 0 320 210"
      fill="none"
      stroke="#302c25"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0" opacity=".28" strokeWidth=".8" />
        </pattern>
      </defs>
      <ellipse
        cx="162"
        cy="182"
        rx="122"
        ry="10"
        stroke="none"
        fill="#302719"
        opacity=".12"
      />
      <circle
        cx="159"
        cy="102"
        r="85"
        fill={books ? "#e0774d" : "#efdcc0"}
        stroke="none"
      />
      <path
        d="M37 150Q93 62 165 96T287 46M275 44l13 1-2 13"
        strokeDasharray="4 5"
        stroke={books ? "#fff5db" : "#ab4728"}
      />
      {folder && (
        <path
          fill="#cc603b"
          d="M53 78V56q0-7 8-7h63l12 15h112q7 0 7 8v104H64Z"
        />
      )}
      <g transform="rotate(-14 155 126)">
        <rect x="92" y="36" width="120" height="136" fill="#c3d1bd" />
        <rect
          x="93"
          y="37"
          width="118"
          height="134"
          fill={"url(#" + id + ")"}
        />
      </g>
      <g className="leaf" transform="rotate(7 160 108)">
        <path d="M99 23h101l27 26v128H99Z" fill="#fffaf0" />
        <path d="M200 23v26h27" fill="#dfd7c3" />
        <path d="M114 44h58m-58 7h40" strokeWidth="4" />
        <circle cx="181" cy="78" r="17" fill="#cf552d" stroke="none" />
        <path d="m112 95 25-28 17 18 10-8 28 24h-80Z" fill="#576555" />
        <path d="m113 99 24-32 17 18 10-8 28 24" fill={"url(#" + id + ")"} />
        <path d="M113 115h78m-78 10h96m-96 10h89m-89 10h55" strokeWidth="2" />
        <path d="M115 125h72" stroke="#f69243" opacity=".6" strokeWidth="9" />
        {kind === "scan" && (
          <path
            className="scanline"
            d="M84 108h164"
            stroke="#ae391d"
            strokeWidth="4"
          />
        )}
      </g>
      {books && (
        <g>
          {["#a8b9a2", "#dc6544", "#ecd19a"].map((color, i) => (
            <g
              key={color}
              transform={
                "translate(" + (35 + (i % 2) * 19) + " " + (162 - i * 23) + ")"
              }
            >
              <path d="M212 0H13Q0 0 0 12t13 12h199Z" fill={color} />
              <path d="M212 4H78q-10 8 0 16h134q-5-8 0-16" fill="#fff7df" />
              <path d="M82 9h120M85 15h119M18 2v20M24 2v20" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}
      {folder && (
        <>
          <path
            d="M65 178 48 96q-2-6 6-6h79l12 12h118l-12 76Z"
            fill="#ec8a56"
          />
          <path d="M66 178 53 109h204l-7 69Z" fill={"url(#" + id + ")"} />
          <circle cx="158" cy="135" r="25" fill="#fffaeb" />
          <path d="M158 148v-25m-10 10 10-10 10 10" strokeWidth="3" />
        </>
      )}
      {kind === "mail" && (
        <g fill="#f7d1a2">
          <path d="M48 87h220v95H48Z" />
          <path d="m48 87 111 66 109-66v95H48Z" />
          <path d="m48 182 85-47m135 47-84-47" />
          <circle cx="159" cy="146" r="15" fill="#b6401f" />
        </g>
      )}
      {["summary", "notes", "cards", "error"].includes(kind) && (
        <g transform="rotate(-8 215 128)">
          <rect
            x="156"
            y="95"
            width="121"
            height="78"
            rx="5"
            fill={kind === "notes" ? "#f6cd79" : "#fffdf7"}
          />
          {kind === "error" ? (
            <path d="M217 113v25m0 14v1" stroke="#b6401f" strokeWidth="8" />
          ) : kind === "cards" ? (
            <path
              d="M203 121c1-24 37-17 21 1l-10 10v5m0 14v1"
              strokeWidth="5"
            />
          ) : (
            <path
              d="M172 115h43m-43 16h87m-87 11h77m-77 11h52"
              strokeWidth="3"
            />
          )}
        </g>
      )}
      {!folder && (
        <g transform="rotate(29 252 112)">
          <path fill="#eca445" d="M245 44h14v111l-7 20-7-20Z" />
          <path d="M245 55h14m-14 5h14m-7 0v93m-7 2h14m-9 14h4" />
          <path d="M245 44q7-10 14 0" fill="#ce5939" />
        </g>
      )}
    </svg>
  );
}
