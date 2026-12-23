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
