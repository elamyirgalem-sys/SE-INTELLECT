const C = {
  strong: '#286b4b',
  mid: '#5aa37f',
  line: '#a8d5b5',
  soft: '#e8f3eb',
  pale: '#f1f8f3',
  ink: '#26352d',
  muted: '#68796e',
  white: '#ffffff',
};

function clip(text, max = 26) {
  const s = String(text || '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

function arrowHead(x1, y1, x2, y2, size = 12) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const a1 = angle + Math.PI - 0.42;
  const a2 = angle + Math.PI + 0.42;
  return `${x2},${y2} ${x2 + size * Math.cos(a1)},${y2 + size * Math.sin(a1)} ${x2 + size * Math.cos(a2)},${y2 + size * Math.sin(a2)}`;
}

function T({ x, y, children, size = 13, weight = 600, fill = C.ink, anchor = 'middle', italic = false }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} fontStyle={italic ? 'italic' : 'normal'} fontFamily="'Manrope Variable', Manrope, sans-serif">
      {children}
    </text>
  );
}

function conceptMap(title) {
  const lines = [];
  const words = String(title || 'Topic').split(' ');
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= 20 && !line2) line1 = (line1 + ' ' + w).trim();
    else line2 = (line2 + ' ' + w).trim();
  }
  if (line2.length > 22) line2 = `${line2.slice(0, 21)}…`;
  lines.push(line1, line2);
  const sats = [
    { x: 118, y: 62, label: 'Key definitions' },
    { x: 562, y: 62, label: 'Formulas' },
    { x: 118, y: 258, label: 'Worked examples' },
    { x: 562, y: 258, label: 'Exam practice' },
  ];
  const curves = [
    'M 252 136 Q 190 120 160 88',
    'M 428 136 Q 490 120 520 88',
    'M 252 184 Q 190 200 160 232',
    'M 428 184 Q 490 200 520 232',
  ];
  return (
    <>
      <rect x="225" y="126" width="230" height="68" rx="18" fill={C.strong} />
      <T x={340} y={lines[1] ? 154 : 165} fill="#fff" size={16} weight={700}>{lines[0]}</T>
      {lines[1] ? <T x={340} y={174} fill="#dcefe2" size={13} weight={600}>{lines[1]}</T> : null}
      {sats.map((s, i) => (
        <g key={s.label}>
          <path d={curves[i]} stroke={C.line} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx={s.x} cy={s.y} r="5" fill={C.line} />
          <rect x={s.x - 92} y={s.y - 26} width="184" height="52" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.8" />
          <T x={s.x} y={s.y + 5} size={13.5} weight={700}>{s.label}</T>
        </g>
      ))}
    </>
  );
}

function parabola() {
  return (
    <>
      <line x1="70" y1="250" x2="612" y2="250" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="616,250 604,244 604,256" fill={C.strong} />
      <line x1="340" y1="292" x2="340" y2="26" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="340,22 334,34 346,34" fill={C.strong} />
      <line x1="340" y1="46" x2="340" y2="293" stroke={C.line} strokeWidth="1.6" strokeDasharray="5 6" />
      <path d="M 110 46 Q 340 540 570 46" stroke={C.strong} strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <circle cx="244" cy="250" r="6" fill={C.white} stroke={C.strong} strokeWidth="2.5" />
      <circle cx="436" cy="250" r="6" fill={C.white} stroke={C.strong} strokeWidth="2.5" />
      <circle cx="340" cy="293" r="6.5" fill={C.strong} />
      <T x={104} y={44} anchor="start" size={15} italic weight={700} fill={C.strong}>y = ax² + bx + c</T>
      <T x={244} y={274} size={12.5} fill={C.muted}>roots</T>
      <T x={436} y={274} size={12.5} fill={C.muted}>roots</T>
      <T x={356} y={292} anchor="start" size={12.5} fill={C.muted}>vertex (h, k)</T>
      <T x={352} y={78} anchor="start" size={12.5} fill={C.muted}>axis of symmetry x = h</T>
      <T x={80} y={236} size={12} fill={C.muted} italic>x</T>
      <T x={352} y={36} anchor="start" size={12} fill={C.muted} italic>y</T>
    </>
  );
}

function triangle() {
  return (
    <>
      <polygon points="150,252 530,252 300,62" fill={C.pale} stroke={C.strong} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 186 252 A 36 36 0 0 0 172 224" fill="none" stroke={C.mid} strokeWidth="2" />
      <path d="M 494 252 A 36 36 0 0 1 507 226" fill="none" stroke={C.mid} strokeWidth="2" />
      <path d="M 282 88 A 30 30 0 0 1 318 88" fill="none" stroke={C.mid} strokeWidth="2" />
      <T x={132} y={246} size={15} weight={800}>A</T>
      <T x={546} y={246} size={15} weight={800}>B</T>
      <T x={300} y={48} size={15} weight={800}>C</T>
      <T x={340} y={274} size={14} italic fill={C.muted}>c</T>
      <T x={206} y={150} size={14} italic fill={C.muted}>b</T>
      <T x={430} y={146} size={14} italic fill={C.muted}>a</T>
      <rect x="478" y="38" width="176" height="118" rx="16" fill={C.white} stroke={C.line} strokeWidth="1.8" />
      <T x={566} y={64} size={13} weight={800} fill={C.strong}>Triangle toolkit</T>
      <T x={566} y={88} size={12.5} fill={C.ink}>Sine rule</T>
      <T x={566} y={110} size={12.5} fill={C.ink}>Cosine rule</T>
      <T x={566} y={132} size={12.5} fill={C.ink}>Area = ½ ab sin C</T>
    </>
  );
}

function vector() {
  const grid = [];
  for (let x = 60; x <= 620; x += 40) grid.push(<line key={`vx${x}`} x1={x} y1="20" x2={x} y2="300" stroke={C.soft} strokeWidth="1" />);
  for (let y = 20; y <= 300; y += 40) grid.push(<line key={`hy${y}`} x1="60" y1={y} x2="620" y2={y} stroke={C.soft} strokeWidth="1" />);
  return (
    <>
      {grid}
      <line x1="140" y1="240" x2="480" y2="240" stroke={C.line} strokeWidth="2" strokeDasharray="6 6" />
      <line x1="480" y1="240" x2="480" y2="120" stroke={C.line} strokeWidth="2" strokeDasharray="6 6" />
      <line x1="140" y1="240" x2="300" y2="90" stroke={C.mid} strokeWidth="3" strokeLinecap="round" />
      <polygon points={arrowHead(140, 240, 300, 90)} fill={C.mid} />
      <line x1="140" y1="240" x2="480" y2="120" stroke={C.strong} strokeWidth="3.6" strokeLinecap="round" />
      <polygon points={arrowHead(140, 240, 480, 120)} fill={C.strong} />
      <circle cx="140" cy="240" r="5.5" fill={C.strong} />
      <T x={122} y={260} size={13} weight={800}>O</T>
      <T x={498} y={118} size={13} weight={800} anchor="start">A</T>
      <T x={318} y={86} size={13} weight={800} anchor="start" fill={C.mid}>B</T>
      <T x={302} y={176} size={15} italic weight={800} fill={C.strong}>a</T>
      <T x={210} y={146} size={14} italic weight={800} fill={C.mid}>b</T>
      <T x={310} y={260} size={12.5} fill={C.muted}>x-component</T>
      <T x={492} y={184} anchor="start" size={12.5} fill={C.muted}>y-component</T>
      <rect x="64" y="36" width="236" height="74" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.8" />
      <T x={82} y={62} anchor="start" size={12.5} weight={700}>Magnitude |a| = √(x² + y²)</T>
      <T x={82} y={86} anchor="start" size={12.5} weight={700}>Direction θ = tan⁻¹(y / x)</T>
    </>
  );
}

function supplyDemand() {
  return (
    <>
      <line x1="110" y1="262" x2="606" y2="262" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="610,262 598,256 598,268" fill={C.strong} />
      <line x1="110" y1="262" x2="110" y2="28" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="110,24 104,36 116,36" fill={C.strong} />
      <line x1="150" y1="66" x2="530" y2="252" stroke={C.strong} strokeWidth="3.4" strokeLinecap="round" />
      <line x1="150" y1="252" x2="530" y2="66" stroke={C.mid} strokeWidth="3.4" strokeLinecap="round" />
      <line x1="110" y1="159" x2="340" y2="159" stroke={C.line} strokeWidth="1.8" strokeDasharray="5 6" />
      <line x1="340" y1="159" x2="340" y2="262" stroke={C.line} strokeWidth="1.8" strokeDasharray="5 6" />
      <circle cx="340" cy="159" r="6.5" fill={C.white} stroke={C.strong} strokeWidth="3" />
      <T x={92} y={164} size={13} weight={800}>P*</T>
      <T x={340} y={282} size={13} weight={800}>Q*</T>
      <T x={540} y={256} anchor="start" size={15} italic weight={800} fill={C.strong}>D</T>
      <T x={540} y={70} anchor="start" size={15} italic weight={800} fill={C.mid}>S</T>
      <T x={354} y={148} anchor="start" size={12.5} fill={C.muted}>Equilibrium</T>
      <T x={84} y={44} size={12.5} fill={C.muted} italic>Price</T>
      <T x={560} y={288} size={12.5} fill={C.muted} italic>Quantity</T>
    </>
  );
}

function normal() {
  return (
    <>
      <line x1="86" y1="250" x2="596" y2="250" stroke={C.strong} strokeWidth="1.6" />
      <path d="M 250 250 C 275 250 285 62 340 62 C 395 62 405 250 430 250 Z" fill={C.line} opacity="0.5" />
      <path d="M 100 250 C 200 250 250 62 340 62 C 430 62 480 250 580 250" fill="none" stroke={C.strong} strokeWidth="3.4" strokeLinecap="round" />
      <line x1="340" y1="62" x2="340" y2="250" stroke={C.strong} strokeWidth="1.8" strokeDasharray="5 6" />
      <line x1="250" y1="250" x2="250" y2="258" stroke={C.muted} strokeWidth="2" />
      <line x1="430" y1="250" x2="430" y2="258" stroke={C.muted} strokeWidth="2" />
      <T x={340} y={276} size={14} weight={800}>μ</T>
      <T x={250} y={276} size={12.5} fill={C.muted}>μ − σ</T>
      <T x={430} y={276} size={12.5} fill={C.muted}>μ + σ</T>
      <T x={340} y={40} size={13.5} weight={700} fill={C.strong}>68% of values lie within 1 standard deviation</T>
      <T x={100} y={290} anchor="start" size={12.5} fill={C.muted}>Normal distribution curve — symmetric about the mean</T>
    </>
  );
}

function tangent() {
  return (
    <>
      <line x1="100" y1="250" x2="610" y2="250" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="614,250 602,244 602,256" fill={C.strong} />
      <line x1="100" y1="250" x2="100" y2="26" stroke={C.strong} strokeWidth="1.6" />
      <polygon points="100,22 94,34 106,34" fill={C.strong} />
      <path d="M 130 70 C 250 70 320 104 400 170 C 450 208 510 228 570 238" fill="none" stroke={C.strong} strokeWidth="3.6" strokeLinecap="round" />
      <line x1="242" y1="64" x2="556" y2="266" stroke={C.mid} strokeWidth="2.4" strokeDasharray="8 6" strokeLinecap="round" />
      <line x1="368" y1="220" x2="432" y2="120" stroke={C.line} strokeWidth="2.2" strokeDasharray="4 5" strokeLinecap="round" />
      <line x1="400" y1="170" x2="400" y2="250" stroke={C.line} strokeWidth="1.8" strokeDasharray="5 6" />
      <circle cx="400" cy="170" r="6.5" fill={C.white} stroke={C.strong} strokeWidth="3" />
      <T x={412} y={162} anchor="start" size={13} weight={800}>P(x, y)</T>
      <T x={562} y={252} anchor="start" size={12.5} fill={C.muted} italic>x</T>
      <T x={112} y={38} anchor="start" size={12.5} fill={C.muted} italic>y</T>
      <rect x="118" y="36" width="212" height="58" rx="14" fill={C.white} stroke={C.line} strokeWidth="1.8" />
      <T x={224} y={60} size={12.5} weight={700}>Tangent gradient = dy/dx</T>
      <T x={224} y={81} size={12.5} fill={C.muted}>Normal is perpendicular to the tangent</T>
    </>
  );
}

function circuit() {
  return (
    <>
      <path d="M 150 80 H 250 M 362 80 H 530 V 240 H 150 V 168 M 150 142 V 80" fill="none" stroke={C.strong} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M 250 80 l 9 -13 l 11 26 l 11 -26 l 11 26 l 11 -26 l 11 26 l 11 -26 l 11 26 l 11 -13" fill="none" stroke={C.strong} strokeWidth="2.6" strokeLinejoin="round" />
      <line x1="134" y1="142" x2="166" y2="142" stroke={C.strong} strokeWidth="3" />
      <line x1="142" y1="160" x2="158" y2="160" stroke={C.strong} strokeWidth="5" />
      <circle cx="530" cy="160" r="17" fill={C.white} stroke={C.strong} strokeWidth="2.6" />
      <T x={530} y={165} size={13} weight={800}>A</T>
      <path d="M 268 80 V 190 H 292 M 344 80 V 190 H 320" fill="none" stroke={C.mid} strokeWidth="1.8" strokeDasharray="5 5" />
      <circle cx="306" cy="190" r="18" fill={C.white} stroke={C.mid} strokeWidth="2.6" />
      <T x={306} y={195} size={13} weight={800} fill={C.strong}>V</T>
      <circle cx="250" cy="80" r="4" fill={C.strong} />
      <circle cx="362" cy="80" r="4" fill={C.strong} />
      <T x={206} y={126} size={12.5} fill={C.muted}>resistor</T>
      <T x={112} y={176} anchor="end" size={12.5} fill={C.muted}>cell</T>
      <T x={560} y={164} anchor="start" size={12.5} fill={C.muted}>ammeter</T>
      <T x={306} y={228} size={12.5} fill={C.muted}>voltmeter</T>
      <T x={92} y={40} anchor="start" size={12.5} weight={700} fill={C.strong}>A series circuit: current I is the same everywhere; V = IR</T>
    </>
  );
}

function cell() {
  return (
    <>
      <rect x="176" y="52" width="328" height="226" rx="72" fill={C.pale} stroke={C.line} strokeWidth="7" />
      <circle cx="300" cy="164" r="52" fill="#dcefe2" stroke={C.strong} strokeWidth="2.6" />
      <circle cx="300" cy="164" r="17" fill={C.strong} opacity="0.72" />
      <ellipse cx="420" cy="112" rx="31" ry="13" fill={C.line} stroke={C.strong} strokeWidth="2" transform="rotate(-24 420 112)" />
      <path d="M 400 122 l 8 -6 l 8 8 l 8 -8 l 8 6 l 8 -8 l 8 6" fill="none" stroke={C.strong} strokeWidth="1.6" transform="rotate(-24 420 112)" />
      <ellipse cx="430" cy="212" rx="31" ry="13" fill={C.line} stroke={C.strong} strokeWidth="2" transform="rotate(18 430 212)" />
      <path d="M 410 222 l 8 -6 l 8 8 l 8 -8 l 8 6 l 8 -8 l 8 6" fill="none" stroke={C.strong} strokeWidth="1.6" transform="rotate(18 430 212)" />
      <circle cx="222" cy="216" r="19" fill={C.white} stroke={C.line} strokeWidth="2.5" />
      <line x1="518" y1="108" x2="452" y2="110" stroke={C.mid} strokeWidth="1.6" />
      <T x={524} y={106} anchor="start" size={12.5} weight={700}>Mitochondria</T>
      <T x={524} y={124} anchor="start" size={11.5} fill={C.muted}>site of respiration</T>
      <line x1="232" y1="160" x2="250" y2="162" stroke={C.mid} strokeWidth="1.6" />
      <T x={226} y={158} anchor="end" size={12.5} weight={700}>Nucleus</T>
      <T x={226} y={176} anchor="end" size={11.5} fill={C.muted}>controls the cell</T>
      <line x1="504" y1="86" x2="488" y2="82" stroke={C.mid} strokeWidth="1.6" />
      <T x={510} y={80} anchor="start" size={12.5} weight={700}>Cell membrane</T>
      <line x1="250" y1="258" x2="230" y2="246" stroke={C.mid} strokeWidth="1.6" />
      <T x={256} y={268} anchor="start" size={12.5} weight={700}>Cytoplasm</T>
      <T x={340} y={32} size={12.5} fill={C.muted}>A typical animal cell — label the organelles</T>
    </>
  );
}

function logicGate() {
  return (
    <>
      <line x1="86" y1="112" x2="150" y2="112" stroke={C.strong} strokeWidth="2.4" />
      <line x1="86" y1="158" x2="150" y2="158" stroke={C.strong} strokeWidth="2.4" />
      <path d="M 150 88 H 222 A 47 47 0 0 1 222 182 H 150 Z" fill={C.white} stroke={C.strong} strokeWidth="3" strokeLinejoin="round" />
      <line x1="269" y1="135" x2="330" y2="135" stroke={C.strong} strokeWidth="2.4" />
      <T x={196} y={141} size={14} weight={800}>AND</T>
      <T x={74} y={108} size={13} weight={800} anchor="end">A</T>
      <T x={74} y={154} size={13} weight={800} anchor="end">B</T>
      <T x={302} y={124} size={13} weight={800}>Q</T>
      <line x1="380" y1="112" x2="404" y2="112" stroke={C.strong} strokeWidth="2.4" />
      <line x1="380" y1="158" x2="404" y2="158" stroke={C.strong} strokeWidth="2.4" />
      <path d="M 404 88 Q 468 88 512 135 Q 468 182 404 182 Q 436 135 404 88 Z" fill={C.white} stroke={C.strong} strokeWidth="3" strokeLinejoin="round" />
      <line x1="512" y1="135" x2="580" y2="135" stroke={C.strong} strokeWidth="2.4" />
      <T x={452} y={141} size={14} weight={800}>OR</T>
      <T x={368} y={108} size={13} weight={800} anchor="end">A</T>
      <T x={368} y={154} size={13} weight={800} anchor="end">B</T>
      <T x={548} y={124} size={13} weight={800}>Q</T>
      <T x={196} y={228} size={12.5} fill={C.muted}>Q = A · B</T>
      <T x={458} y={228} size={12.5} fill={C.muted}>Q = A + B</T>
      <T x={340} y={40} size={12.5} weight={700} fill={C.strong}>Logic gates — AND outputs 1 only when both inputs are 1</T>
    </>
  );
}

const RENDERERS = {
  parabola,
  triangle,
  vector,
  supplyDemand,
  normal,
  tangent,
  circuit,
  cell,
  logicGate,
};

export default function TopicDiagram({ type = 'conceptMap', title = '', caption = 'Topic overview' }) {
  const renderer = RENDERERS[type];
  return (
    <figure className="topic-diagram">
      <svg viewBox="0 0 680 320" role="img" aria-label={`${caption}: ${title}`} preserveAspectRatio="xMidYMid meet">
        {renderer ? renderer() : conceptMap(title)}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
