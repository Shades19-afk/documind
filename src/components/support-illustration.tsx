export function SupportIllustration() {
  return (
    <svg
      className="support-art"
      viewBox="0 0 540 440"
      role="img"
      aria-labelledby="support-art-title"
    >
      <title id="support-art-title">
        A book, handwritten study notes, and a steaming cup of coffee
      </title>
      <rect x="14" y="12" width="512" height="416" rx="28" fill="#eee9dc" />
      <path
        d="M56 344c69-25 125-27 188-8 76 23 140 20 239-8v62H56z"
        fill="#ded5c4"
      />
      <path d="M66 110h220v224H66z" fill="#d2c8b7" opacity=".55" />
      <g className="support-paper">
        <path
          d="M80 89c54-21 117-18 171 2l-5 194c-55-20-111-21-170-1z"
          fill="#fffdf8"
          stroke="#c9bda9"
          strokeWidth="2"
        />
        <path
          d="M246 91c54-22 111-20 169 3l-6 191c-57-21-108-21-168 0z"
          fill="#fffdf8"
          stroke="#c9bda9"
          strokeWidth="2"
        />
        <path
          d="M246 91c-5 65-6 129-5 194"
          fill="none"
          stroke="#c9bda9"
          strokeWidth="2"
        />
        <path
          d="M101 123c35-11 71-9 105 0m-106 18c39-11 76-10 112 1m-111 17c34-9 68-9 100 0m-99 18c24-7 51-8 77-3m-75 20c36-9 72-7 107 3m-105 17c30-8 58-8 88-1m-87 18c22-6 45-6 67-1"
          fill="none"
          stroke="#a49b8b"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="m287 128 12 10 18-21m-28 44c28-9 55-9 81 0m-82 18c33-9 67-7 99 2m-100 18c22-6 48-6 72 0"
          fill="none"
          stroke="#bd4826"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </g>
      <g transform="rotate(5 388 302)">
        <path
          d="M304 250h142l-8 111H310z"
          fill="#f3d9c8"
          stroke="#bd4826"
          strokeWidth="2"
        />
        <path
          d="M321 274c29-6 58-5 87 2m-86 17 61-1m-58 18c20-5 43-5 63 0"
          fill="none"
          stroke="#8b604c"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="m383 315 8 6 13-16"
          fill="none"
          stroke="#bd4826"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </g>
      <g>
        <path
          d="M153 294h113c-3 32-13 47-28 50h-59c-16-3-24-18-26-50z"
          fill="#bd4826"
        />
        <path
          d="M266 302h13c21 0 20 27-1 27h-12"
          fill="none"
          stroke="#bd4826"
          strokeLinecap="round"
          strokeWidth="9"
        />
        <path d="M166 292h87" stroke="#f4c99f" strokeWidth="4" />
        <defs><clipPath id="coffee-window"><path d="M165 302h89q-5 28-18 32h-52q-14-4-19-32Z" /></clipPath></defs>
        <g clipPath="url(#coffee-window)"><rect x="164" y="301" width="91" height="35" fill="#edb48f" /><path className="coffee-level" d="M163 304q23-4 46 0t48 0v36h-94Z" fill="#674232" /></g>
        <ellipse cx="209" cy="295" rx="43" ry="4" fill="#6b402e" />
        <path
          className="support-steam steam-one"
          d="M181 275c-9-13 9-17 1-30m30 30c-9-13 9-17 1-30m30 30c-9-13 9-17 1-30"
          fill="none"
          stroke="#998a76"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>
      <circle cx="451" cy="111" r="3" fill="#bd4826" />
      <path
        d="m434 83 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"
        fill="#bd4826"
      />
      <path
        d="M92 356h96m225 0h36"
        stroke="#bcae99"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}
