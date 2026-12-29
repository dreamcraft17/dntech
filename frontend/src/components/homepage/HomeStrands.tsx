/**
 * The homepage's signature drawing: nine loose strands tangle, then leave as
 * three straight bundles. Each bundle lands on one column of HomeJobPaths, so
 * the exits must stay at 0, 1/3 and 2/3 of the width (see `.hm-path__rails`).
 * Every strand starts at one of five labelled sources, spaced a fifth apart.
 */

type Point = readonly [x: number, y: number];

const WIDTH = 1200;
const HEIGHT = 320;
const EXIT_Y = 262;

/** Starting points: the centre of each source's dot in `.hm-stage__source`. */
const SPREADSHEET: Point = [3, 0];
const CHAT: Point = [243, 0];
const RECEIPTS: Point = [483, 0];
const ATTENDANCE: Point = [723, 0];
const LEGACY: Point = [963, 0];

/** Rail offsets inside a 400-unit column: 1.5%, 4% and 6.5% in homepage.css. */
const RAILS = [6, 16, 26] as const;

const BUNDLES: { key: 'build' | 'workflow' | 'evaluate'; column: number; strands: Point[][] }[] = [
  {
    key: 'build',
    column: 0,
    strands: [
      [LEGACY, [820, 60], [560, 190], [430, 90], [640, 50], [690, 160], [330, 185]],
      [RECEIPTS, [760, 90], [900, 170], [1010, 80], [800, 40], [470, 140], [170, 170]],
      [CHAT, [380, 60], [620, 110], [560, 200], [400, 150], [520, 70], [240, 120]],
    ],
  },
  {
    key: 'workflow',
    column: 400,
    strands: [
      [SPREADSHEET, [210, 70], [520, 60], [780, 150], [700, 210], [540, 130], [600, 60], [440, 175]],
      [ATTENDANCE, [700, 50], [450, 110], [300, 190], [240, 90], [480, 80], [560, 175]],
      [LEGACY, [1040, 120], [760, 190], [620, 80], [860, 70], [800, 180], [520, 190]],
    ],
  },
  {
    key: 'evaluate',
    column: 800,
    strands: [
      [SPREADSHEET, [330, 140], [640, 170], [910, 90], [980, 180], [760, 200], [700, 100], [800, 160]],
      [RECEIPTS, [320, 50], [270, 150], [560, 195], [880, 120], [1050, 60], [990, 190]],
      [ATTENDANCE, [980, 50], [1090, 150], [900, 200], [690, 120], [820, 60], [930, 170]],
    ],
  },
];

/** Smooth curve through every point. It enters and leaves vertically so the ends read as cables. */
function strandPath(points: Point[], exitX: number): string {
  const all: Point[] = [...points, [exitX, EXIT_Y], [exitX, HEIGHT]];
  const last = all.length - 1;
  const tangent = (index: number): Point => {
    if (index === 0) return [0, 90];
    if (index >= last - 1) return [0, index === last ? 60 : 200];
    return [(all[index + 1][0] - all[index - 1][0]) * 0.6, (all[index + 1][1] - all[index - 1][1]) * 0.6];
  };

  let d = `M${all[0][0]} ${all[0][1]}`;
  for (let i = 0; i < last; i += 1) {
    // The final segment is the straight run into the rail.
    if (i === last - 1) return `${d}V${HEIGHT}`;
    const [ax, ay] = tangent(i);
    const [bx, by] = tangent(i + 1);
    const c1 = [all[i][0] + ax / 3, all[i][1] + ay / 3];
    const c2 = [all[i + 1][0] - bx / 3, all[i + 1][1] - by / 3];
    d += `C${[...c1, ...c2, ...all[i + 1]].map((n) => Math.round(n)).join(' ')}`;
  }
  return d;
}

const DRAWN = BUNDLES.map(({ key, column, strands }) => ({
  key,
  paths: strands.map((points, index) => strandPath(points, column + RAILS[index])),
}));

export function HomeStrands() {
  return (
    <svg
      className="hm-strands"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {DRAWN.map(({ key, paths }) => (
        <g key={key} className={`hm-strands__bundle hm-strands__bundle--${key}`}>
          {paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      ))}
    </svg>
  );
}
