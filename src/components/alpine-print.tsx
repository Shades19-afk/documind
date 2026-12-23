export function AlpinePrint() {
  const trees = Array.from({ length: 47 }, (_, i) => {
    const x = (i * 97) % 439;
    const y = 151 + Math.sin(x / 43) * 9 + (i % 5) * 6;
    if (x > 185 && x < 242) return null;
    const scale = .55 + (i % 6) * .14;
    return <use key={i} href="#plate-pine" transform={`translate(${x} ${y}) scale(${scale})`} />;
  });
  return <svg className="alpine-print" viewBox="0 0 440 216" role="img" aria-label="Woodcut of pine forests and a winding river below an Alpine ridge">
    <defs>
      <pattern id="plate-hatch" patternUnits="userSpaceOnUse" width="5" height="5"><path d="M-1 5 5-1M4 6 6 4" fill="none" stroke="var(--print-ink)" strokeWidth=".8" /></pattern>
      <path id="plate-pine" d="M0-25-5-14l3-1-6 9 4-2-7 9 9-2v5h3v-5l9 2-7-9 4 2-6-9 3 1Z" fill="var(--print-ink)" />
      <clipPath id="plate-frame"><rect width="440" height="216" /></clipPath>
    </defs>
    <g clipPath="url(#plate-frame)">
      <rect width="440" height="216" fill="var(--print-sky)" />
      <g className="plate-stars" fill="#f9ecd1">{[[24,20],[104,26],[173,13],[244,32],[316,20],[394,26],[363,48]].map(([x,y])=><path key={x} d={`M${x} ${y-2}l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z`}/>)}</g>
      <circle className="plate-sun" cx="321" cy="61" r="33" fill="#c9572e" />
      <path className="plate-moon" d="M310 27a26 26 0 1 0 32 34 27 27 0 0 1-32-34Z" fill="#e8dab2" />
      <path d="m0 108 69-48 44 30 53-54 49 39 36-29 70 47 47-28 72 39v74H0Z" fill="var(--print-far)" />
      <path d="m0 136 57-39 18 8 69-76 20 12 17 30 15-4 38 44 33-30 12 4 32-32 66 55 17-9 46 34v46H0Z" fill="var(--print-paper)" stroke="var(--print-ink)" />
      <path d="m144 29-19 50-30 39 32-20-9 22 38-40 13 8-11-28 23 11-17-30Zm167 24-19 38-35 34 30-17-9 20 43-39 25 14Z" fill="url(#plate-hatch)" stroke="var(--print-ink)" strokeWidth=".7" />
      <g fill="none" stroke="var(--print-ink)" strokeWidth=".65" opacity=".8">
        <path d="m144 31-5 22-10 11-2 10-19 18m33-49-3 19-12 20-10 8-8 13m43-56 9 16 1 11 11 15 8 6m-31-39-1 16-10 21-5 6m20-29 3 13 10 12 3 11 15 11m-37-30-8 9-9 18-13 9m190-65-3 11-12 12-5 12-12 10m36-38 4 13 11 13 5 10m-24-23-7 16-14 10-5 8m-89-39 7 14 11 6 9 16m-31-29-10 12-3 9" />
      </g>
      {Array.from({length:12},(_,i)=><path key={i} d={`M-5 ${126+i*2}q64 -31 123 -8t112 4 106 -4 112 8`} fill="none" stroke="var(--print-ink)" opacity=".42" strokeWidth=".8"/>)}
      <path d="M0 143q76-30 157-3t153-3q69-27 130-2v81H0Z" fill="var(--print-near)" />
      <path d="M219 133q-39 9-7 17t-12 18q-49 12 13 18t-32 30h65q49-24-19-35t-6-17q38-11-2-17t0-14Z" fill="var(--print-paper)" />
      {trees}
      {Array.from({length:9},(_,i)=><path key={i} d={`M0 ${184+i*4}q49 -14 112 -3t64 4m105 -8q76 -9 161 0`} fill="none" stroke="var(--print-ink)" opacity=".5" />)}
      <path d="M56 40q5-2 9 2 2-7 7-7m11 8q3-1 6 2 1-4 5-5" fill="none" stroke="var(--print-ink)" strokeWidth="1.4" />
    </g>
  </svg>;
}

export function GeologyPrint() {
  const layers = [
    { d: "M0 110 43 105 87 115 136 94 181 103 234 124 289 107 334 114 382 94 440 102V216H0Z", fill: "var(--geo-upper)" },
    { d: "M0 133Q60 111 115 143T222 145 335 132 440 129V216H0Z", fill: "var(--geo-middle)" },
    { d: "M0 152Q65 137 115 158T230 165 330 152 440 151V216H0Z", fill: "var(--geo-lower)" },
    { d: "M0 176Q50 163 107 182T233 189 344 176 440 168V216H0Z", fill: "var(--geo-bedrock)" },
  ];
  return (
    <svg className="alpine-print" viewBox="0 0 440 216" role="img" aria-label="Engraved mountain cross-section with sedimentary rock layers, exposed roots and geological survey annotations">
      <defs>
        <pattern id="geo-sediment" patternUnits="userSpaceOnUse" width="8" height="6">
          <path d="M0 1h5m-2 4h5" fill="none" stroke="var(--print-ink)" strokeWidth=".65" opacity=".55" />
        </pattern>
        <pattern id="geo-stone" patternUnits="userSpaceOnUse" width="20" height="16">
          <path d="m0 12 6-3 6 1 8-6M6 9 5 1m7 9 2 6" fill="none" stroke="var(--print-ink)" strokeWidth=".65" opacity=".5" />
        </pattern>
        <pattern id="geo-slope" patternUnits="userSpaceOnUse" width="5" height="5">
          <path d="M-1 5 5-1M4 6 6 4" stroke="var(--print-ink)" strokeWidth=".65" opacity=".7" />
        </pattern>
      </defs>
      <rect width="440" height="216" fill="var(--print-sky)" />
      <path d="M0 108 50 77 84 93 134 54 168 74 221 44 259 79 291 67 340 88 385 52 440 88V128H0Z" fill="var(--print-far)" />
      <path d="M0 115 48 91 76 104 149 24 169 43 194 63 239 95 270 76 306 44 323 61 350 83 374 74 440 108V128H0Z" fill="var(--print-paper)" stroke="var(--print-ink)" />
      <path d="m149 24-13 37-34 40 38-17-7 15 32-35 29 4-24-25Zm157 20-14 34-24 18 27-8-13 16 41-43Z" fill="url(#geo-slope)" stroke="var(--print-ink)" strokeWidth=".7" />
      <g stroke="var(--print-ink)" strokeWidth=".8">
        {layers.map((layer, index) => <g key={index}><path d={layer.d} fill={layer.fill} /><path d={layer.d} fill={index % 2 ? "url(#geo-stone)" : "url(#geo-sediment)"} stroke="none" /></g>)}
      </g>
      <path d="M0 112Q56 101 85 112t54-11 94 20 98-6 109-11" fill="none" stroke="var(--print-ink)" strokeWidth="2" />
      <g stroke="var(--print-ink)" fill="none" strokeLinecap="round">
        <path d="M66 110V79m0 1-9 12 9-3 8 3-8-12m0 11-15 12 15-4 12 4-12-12m-1 19q-4 17-18 26m18-26q8 15 26 24m-23-17 2 24m-13-17-12 3m31-2 12-1" strokeWidth="1.3" />
        <path d="M364 104v-24m0 1-8 10 8-3 8 3-8-10m0 10-12 10 12-4 12 4-12-10m0 13q-3 19-24 26m24-26q14 12 27 25m-25-15 2 18" strokeWidth="1.1" />
        <path d="m194 115-16 27 9 19-13 25 6 30m64-93 14 29-10 18 20 23-7 23" strokeWidth="1.3" strokeDasharray="3 3" opacity=".8" />
        <path d="m18 188 12-16 35 4 12 21-30 13Zm8 6 21-11 17 9m75-7 19-13 22 14-6 15-29 2Zm170-6 32-15 21 17-10 24-34-4Z" strokeWidth="1.1" />
        <path d="M149 24v-9h52m105 29 14-17h66M12 139h27l22-12m337 26h24m-12 0v43m-4-43h8m-8 43h8" strokeWidth=".65" />
      </g>
      <g fill="var(--print-ink)" fontFamily="Georgia, serif" fontSize="8" stroke="none">
        <text x="205" y="17">Ridge A</text><text x="327" y="24">Ridge B</text>
        <text x="13" y="150">Roots</text><text x="292" y="142">Sandstone</text>
        <text x="282" y="202">Bedrock</text><text x="426" y="180" transform="rotate(-90 426 180)">Depth</text>
      </g>
    </svg>
  );
}

export function MigrationPrint() {
  return (
    <svg className="alpine-print" viewBox="0 0 440 216" role="img" aria-label="Engraved migrating birds following a dotted route across distant mountain peaks and a flowing river">
      <defs>
        <pattern id="migration-hatch" patternUnits="userSpaceOnUse" width="6" height="6">
          <path d="M-1 6 6-1m-1 8 3-3" stroke="var(--print-ink)" strokeWidth=".65" opacity=".65" />
        </pattern>
        <path id="migration-bird" d="M-17-1Q-9-6-3 0L0-4 3 0Q9-6 17-1 9-1 4 4L0 8-4 4Q-9-1-17-1Z" fill="var(--bird-ink)" />
      </defs>
      <rect width="440" height="216" fill="var(--print-sky)" />
      <g className="plate-stars" fill="#dfebe9">
        {[ [23,20], [73,31], [128,17], [190,41], [250,18], [312,34], [395,20], [416,58] ].map(([x,y]) =>
          <path key={x} d={`M${x} ${y-3}l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z`} />)}
      </g>
      <circle className="plate-sun" cx="348" cy="57" r="24" fill="#d6af7b" />
      <path className="plate-moon" d="M342 32a25 25 0 1 0 27 27 25 25 0 0 1-27-27Z" fill="#e4e1cc" />
      <path d="M0 115 56 66 92 91 146 49 202 86 233 64 291 98 332 74 372 89 440 57V168H0Z" fill="var(--print-far)" />
      <path d="M0 136 74 92 97 110 150 73 166 90 204 126 254 81 288 112 329 95 367 131 440 101V178H0Z" fill="var(--print-paper)" stroke="var(--print-ink)" strokeWidth=".8" />
      <path d="m150 73-18 28-24 26 27-11-8 15 39-41Zm104 8-20 30-18 14 31-12-7 18 48-19Z" fill="url(#migration-hatch)" />
      <path d="M0 151q66-23 126 5t132-6 182-12v78H0Z" fill="var(--print-near)" />
      <path d="M232 146q-27 9 3 20t-18 18q-28 12 16 32h83q-84-21-44-34t-9-20q-25-9-10-15Z" fill="var(--print-paper)" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${172+i*4}q57-17 125-2t75 4m95 -1q55-8 145-14`} stroke="var(--print-ink)" strokeWidth=".7" opacity=".6" fill="none" />)}
      <g fill="none" stroke="var(--print-ink)" strokeWidth=".8" opacity=".7">
        <path d="M28 100Q121 10 198 45t117 14q56-38 104-19" strokeDasharray="2 4" />
        <path d="m29 100 43-69 56-14 62 24 60-23 62 16 83-14" strokeDasharray="1 5" opacity=".7" />
        <circle cx="29" cy="100" r="3" /><circle cx="198" cy="45" r="3" /><circle cx="419" cy="40" r="3" />
        <circle cx="389" cy="105" r="14" /><path d="M389 85v40m-20-20h40m-29 9 9-18 7 8" />
      </g>
      <g>
        {[[76,61,.8,-18],[112,47,.92,-12],[151,39,1.15,2],[204,55,.8,16],[245,65,.76,8],[290,49,.64,-18],[323,29,.45,-14]].map(([x,y,scale,angle]) =>
          <use key={x} href="#migration-bird" transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} />)}
      </g>
      <g fill="var(--print-ink)" fontFamily="Georgia, serif" fontSize="8" stroke="none">
        <text x="14" y="95">Departure</text><text x="181" y="34">Waypoint II</text><text x="390" y="32">Return</text>
        <text x="386" y="88">N</text><text x="294" y="210">Flumen</text>
      </g>
    </svg>
  );
}
