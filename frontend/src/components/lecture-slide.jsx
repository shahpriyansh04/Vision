// Slides drawn from the built-in sample lecture, in the line style of the site.

const LINE = "var(--slide-line)";
const DIM = "var(--slide-dim)";
const MARK = "var(--slide-mark)";
const BOX = 58;
const LEFT = 56;
const boxX = (i) => LEFT + i * BOX;

function Buckets({ y, marked = [] }) {
  return (
    <>
      <g fill="none" stroke={LINE} strokeWidth="1.6">
        <rect x={LEFT} y={y} width={BOX * 8} height={BOX} />
        <path d={[1, 2, 3, 4, 5, 6, 7].map((i) => `M${boxX(i)} ${y}v${BOX}`).join("")} />
      </g>
      {marked.map((i) => (
        <rect key={i} x={boxX(i)} y={y} width={BOX} height={BOX} fill="none" stroke={MARK} strokeWidth="2.4" />
      ))}
      <g fontSize="24" textAnchor="middle">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <text key={i} x={boxX(i) + BOX / 2} y={y + BOX + 32} fill={marked.includes(i) ? MARK : LINE}>
            {i}
          </text>
        ))}
      </g>
    </>
  );
}

function Key({ x, y, r = 40, children }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="var(--slide)" stroke={LINE} strokeWidth="1.6" />
      <text x={x} y={y + 9} fontSize="28" textAnchor="middle" fill="#fff">
        {children}
      </text>
    </>
  );
}

const frame = {
  viewBox: "0 0 576 340",
  role: "img",
  style: { background: "var(--slide)", fontFamily: "var(--font-display)" },
};

// 01:40: dog and owl both hash to bucket 2
export function CollisionSlide({ className }) {
  const target = boxX(2) + BOX / 2;
  return (
    <svg {...frame} className={className} aria-label="Lecture slide: the keys dog and owl both land in bucket 2 of eight">
      <g fill="none" stroke={DIM} strokeWidth="1.4" strokeDasharray="3 6">
        <path d={`M118 78 L${target} 200`} />
        <path d={`M284 78 L${target} 200`} />
      </g>
      <Key x={118} y={78}>dog</Key>
      <Key x={284} y={78}>owl</Key>
      <text x="350" y="87" fontSize="24" fill={LINE}>50 mod 8 = 2</text>
      <Buckets y={204} marked={[2]} />
    </svg>
  );
}

// 01:55: separate chaining keeps both keys in one linked list
export function ChainingSlide({ className }) {
  const start = boxX(2) + BOX / 2;
  return (
    <svg {...frame} className={className} aria-label="Lecture slide: bucket 2 holds a short linked list with dog, then owl">
      <Buckets y={56} marked={[2]} />
      <g fill="none" stroke={MARK} strokeWidth="2">
        <path d={`M${start} 160V246H252`} />
        <path d="M332 246H392" />
        <path d="m244 240 8 6-8 6M384 240l8 6-8 6" />
      </g>
      <Key x={292} y={246}>dog</Key>
      <Key x={432} y={246}>owl</Key>
    </svg>
  );
}
