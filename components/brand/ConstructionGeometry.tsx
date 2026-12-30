import { cn } from "@/lib/utils"

/**
 * ConstructionGeometry — slow-moving, sacred-geometry drafting plates for wide screens.
 *
 * Three related instruments share one frame (glow, orbit rings, ember core, plumb
 * bob, spirit level):
 *   - cube  : hexagram + flower-of-life plate around a turning wireframe cube
 *   - octa  : octagram + eight-fold rosette plate around a turning octahedron
 *   - tetra : trefoil + nested triangles plate around a turning tetrahedron
 *
 * Decorative only: aria-hidden, pointer-events-none, pure CSS motion with a
 * static rest pose under prefers-reduced-motion. Container query units (cqw)
 * let one component scale from a wide-screen header centrepiece to the hero
 * backdrop. The visual styles live in app/globals.css under "geo-*".
 */

export type GeometryVariant = "cube" | "octa" | "tetra"

const C = 300
const R_OUTER = 274
const R_PETAL = 137

/** 0° = top, clockwise. */
function polar(radius: number, degrees: number) {
  const rad = ((degrees - 90) * Math.PI) / 180
  return { x: C + radius * Math.cos(rad), y: C + radius * Math.sin(rad) }
}

const f = (n: number) => n.toFixed(2)
const pts = (points: { x: number; y: number }[]) => points.map((p) => `${f(p.x)},${f(p.y)}`).join(" ")
const ring = (count: number, radius = R_OUTER, offset = 0) =>
  Array.from({ length: count }, (_, i) => polar(radius, offset + (360 / count) * i))

/** Drafting scale ticks along a ray. */
function scaleTicks(degrees: number) {
  const end = polar(R_OUTER, degrees)
  const ux = (end.x - C) / R_OUTER
  const uy = (end.y - C) / R_OUTER
  const px = -uy
  const py = ux
  return [150, 174, 198, 222, 246, 266].map((r, i) => {
    const x = C + ux * r
    const y = C + uy * r
    const half = i % 2 === 0 ? 5 : 3
    return { x1: x - px * half, y1: y - py * half, x2: x + px * half, y2: y + py * half }
  })
}

/** Compass-dial ticks around the outer ring. */
function dialTicks(count: number, majorEvery: number) {
  return Array.from({ length: count }, (_, i) => {
    const major = i % majorEvery === 0
    const mid = i % 2 === 0
    return { angle: (360 / count) * i, inner: major ? 278 : mid ? 284 : 289, major, mid }
  })
}

const CORNERS = "M22 10v12M10 22h12M578 10v12M590 22h-12M22 590v-12M10 578h12M578 590v-12M590 578h-12"

function CenterCross({ x, y }: { x: number; y: number }) {
  return <path d={`M${f(x - 4.5)} ${f(y)}h9M${f(x)} ${f(y - 4.5)}v9`} className="g-copper-bright" />
}

/* ------------------------------------------------------------------ plates */

function CubePlate() {
  const verts = ring(6)
  const petals = ring(6, R_PETAL)
  const triA = pts([verts[0], verts[2], verts[4]])
  const triB = pts([verts[1], verts[3], verts[5]])
  const ray = polar(R_OUTER, 120)
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      {verts.map((p, i) => (
        <line key={`spoke-${i}`} x1={C} y1={C} x2={f(p.x)} y2={f(p.y)} className="g-faint" strokeDasharray="2 7" />
      ))}
      <line x1={C} y1={C} x2={f(ray.x)} y2={f(ray.y)} className="g-faint" />
      {scaleTicks(120).map((t, i) => (
        <line key={`tick-${i}`} x1={f(t.x1)} y1={f(t.y1)} x2={f(t.x2)} y2={f(t.y2)} className="g-copper-soft" />
      ))}
      <circle cx={C} cy={C} r="290" className="g-hair" />
      <circle cx={C} cy={C} r={R_OUTER} className="g-copper-soft" />
      {dialTicks(12, 3).map((t, i) => (
        <line
          key={`prot-${i}`}
          x1={C}
          y1={C - 296}
          x2={C}
          y2={C - t.inner}
          transform={`rotate(${t.angle} ${C} ${C})`}
          className={t.major ? "g-copper-bright" : "g-hair"}
        />
      ))}
      <polygon points={triA} className="g-copper" />
      <polygon points={triB} className="g-copper" />
      <polygon points={pts(petals)} className="g-hair" />
      {petals.map((c, i) => (
        <circle key={`petal-${i}`} cx={f(c.x)} cy={f(c.y)} r={R_PETAL} className="g-copper-soft" />
      ))}
      <circle cx={C} cy={C} r={R_PETAL} className="g-copper" />
      <circle cx={C} cy={C} r="72" className="g-hair" />
      {[...petals, { x: C, y: C }].map((c, i) => (
        <CenterCross key={`center-${i}`} x={c.x} y={c.y} />
      ))}
      <path d={CORNERS} className="g-hair" />
    </svg>
  )
}

function OctaPlate() {
  const verts = ring(8)
  const inner = ring(8, R_PETAL)
  const petals = ring(8, R_PETAL)
  const sqA = pts([verts[0], verts[2], verts[4], verts[6]])
  const sqB = pts([verts[1], verts[3], verts[5], verts[7]])
  const ray = polar(R_OUTER, 135)
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      {verts.map((p, i) => (
        <line key={`spoke-${i}`} x1={C} y1={C} x2={f(p.x)} y2={f(p.y)} className="g-faint" strokeDasharray="2 7" />
      ))}
      <line x1={C} y1={C} x2={f(ray.x)} y2={f(ray.y)} className="g-faint" />
      {scaleTicks(135).map((t, i) => (
        <line key={`tick-${i}`} x1={f(t.x1)} y1={f(t.y1)} x2={f(t.x2)} y2={f(t.y2)} className="g-copper-soft" />
      ))}
      <circle cx={C} cy={C} r="290" className="g-hair" />
      <circle cx={C} cy={C} r={R_OUTER} className="g-copper-soft" />
      {dialTicks(16, 4).map((t, i) => (
        <line
          key={`prot-${i}`}
          x1={C}
          y1={C - 296}
          x2={C}
          y2={C - t.inner}
          transform={`rotate(${t.angle} ${C} ${C})`}
          className={t.major ? "g-copper-bright" : t.mid ? "g-copper-soft" : "g-hair"}
        />
      ))}
      {/* octagram (two squares), inner octagon and diamond */}
      <polygon points={sqA} className="g-copper" />
      <polygon points={sqB} className="g-copper" />
      <polygon points={pts(inner)} className="g-hair" />
      <polygon points={pts([inner[0], inner[2], inner[4], inner[6]])} className="g-copper-soft" />
      {/* eight-fold compass rosette */}
      {petals.map((c, i) => (
        <circle key={`petal-${i}`} cx={f(c.x)} cy={f(c.y)} r={R_PETAL} className="g-copper-soft" />
      ))}
      <circle cx={C} cy={C} r={R_PETAL} className="g-copper" />
      <circle cx={C} cy={C} r="72" className="g-hair" />
      {[...petals, { x: C, y: C }].map((c, i) => (
        <CenterCross key={`center-${i}`} x={c.x} y={c.y} />
      ))}
      <path d={CORNERS} className="g-hair" />
    </svg>
  )
}

function TetraPlate() {
  const spokes = ring(6)
  const outer = ring(3)
  const inner = ring(3, R_PETAL)
  const ray = polar(R_OUTER, 120)
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      {spokes.map((p, i) => (
        <line key={`spoke-${i}`} x1={C} y1={C} x2={f(p.x)} y2={f(p.y)} className="g-faint" strokeDasharray="2 7" />
      ))}
      <line x1={C} y1={C} x2={f(ray.x)} y2={f(ray.y)} className="g-faint" />
      {scaleTicks(120).map((t, i) => (
        <line key={`tick-${i}`} x1={f(t.x1)} y1={f(t.y1)} x2={f(t.x2)} y2={f(t.y2)} className="g-copper-soft" />
      ))}
      <circle cx={C} cy={C} r="290" className="g-hair" />
      <circle cx={C} cy={C} r={R_OUTER} className="g-copper-soft" />
      {dialTicks(12, 4).map((t, i) => (
        <line
          key={`prot-${i}`}
          x1={C}
          y1={C - 296}
          x2={C}
          y2={C - t.inner}
          transform={`rotate(${t.angle} ${C} ${C})`}
          className={t.major ? "g-copper-bright" : t.mid ? "g-copper-soft" : "g-hair"}
        />
      ))}
      {/* three-fold trefoil + nested triangles */}
      <polygon points={pts(outer)} className="g-copper" />
      <polygon points={pts(inner)} className="g-copper-soft" />
      {inner.map((c, i) => (
        <circle key={`petal-${i}`} cx={f(c.x)} cy={f(c.y)} r={R_PETAL} className="g-copper" />
      ))}
      <circle cx={C} cy={C} r={R_PETAL} className="g-copper-soft" />
      <circle cx={C} cy={C} r="72" className="g-hair" />
      {[...inner, { x: C, y: C }].map((c, i) => (
        <CenterCross key={`center-${i}`} x={c.x} y={c.y} />
      ))}
      <path d={CORNERS} className="g-hair" />
    </svg>
  )
}

/* ------------------------------------------------------------------ faces */

/** Full class names must stay literal so Tailwind keeps the rules in @layer components. */
const CUBE_FACES = [
  "geo-face--front",
  "geo-face--back",
  "geo-face--right",
  "geo-face--left",
  "geo-face--top",
  "geo-face--bottom",
] as const

function CubeFaceArt() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="geo-face-art">
      <rect x="9" y="9" width="82" height="82" className="g-frame" />
      <circle cx="50" cy="50" r="35" className="g-ring" />
      <circle cx="50" cy="50" r="3.2" className="g-core" />
      <path d="M14 14 86 86M86 14 14 86" className="g-diag" />
      <path d="M50 1v9M50 90v9M1 50h9M90 50h9" className="g-tick" />
    </svg>
  )
}

const TRI_H = 86.6025

/** Equilateral-triangle face art. `down` points the apex toward the bottom edge. */
function TriangleFaceArt({ down = false }: { down?: boolean }) {
  const cy = down ? TRI_H / 3 : (TRI_H * 2) / 3
  const corners: [number, number][] = down
    ? [
        [50, TRI_H],
        [100, 0],
        [0, 0],
      ]
    : [
        [50, 0],
        [100, TRI_H],
        [0, TRI_H],
      ]
  const inset = corners
    .map(([x, y]) => `${f(50 + (x - 50) * 0.58)},${f(cy + (y - cy) * 0.58)}`)
    .join(" ")
  const baseY = down ? 0 : TRI_H
  return (
    <svg viewBox={`0 0 100 ${TRI_H}`} aria-hidden="true" className="geo-face-art">
      <polygon points={corners.map(([x, y]) => `${f(x)},${f(y)}`).join(" ")} className="g-tri-frame" />
      <polygon points={inset} className="g-tri-inset" />
      <circle cx="50" cy={f(cy)} r="28.87" className="g-tri-incircle" />
      <path
        d={`M50 ${f(cy)}L50 ${f(down ? TRI_H : 0)}M50 ${f(cy)}L0 ${f(baseY)}M50 ${f(cy)}L100 ${f(baseY)}`}
        className="g-diag"
      />
      <circle cx="50" cy={f(cy)} r="15" className="g-tri-ring" />
      <circle cx="50" cy={f(cy)} r="2.8" className="g-core" />
    </svg>
  )
}

/** Octahedron: top four faces point down locally, bottom four point up. */
const OCTA_FACES = [
  { cls: "geo-octa-face--u1", down: true },
  { cls: "geo-octa-face--u2", down: true },
  { cls: "geo-octa-face--u3", down: true },
  { cls: "geo-octa-face--u4", down: true },
  { cls: "geo-octa-face--d1", down: false },
  { cls: "geo-octa-face--d2", down: false },
  { cls: "geo-octa-face--d3", down: false },
  { cls: "geo-octa-face--d4", down: false },
] as const

/** Tetrahedron: faces 1–2 point up locally, faces 3–4 point down. */
const TETRA_FACES = [
  { cls: "geo-tetra-face--1", down: false },
  { cls: "geo-tetra-face--2", down: false },
  { cls: "geo-tetra-face--3", down: true },
  { cls: "geo-tetra-face--4", down: true },
] as const

const VARIANT_CLASS: Record<GeometryVariant, string | undefined> = {
  cube: undefined,
  octa: "geo-motif--octa",
  tetra: "geo-motif--tetra",
}

export function ConstructionGeometry({ className, variant = "cube" }: { className?: string; variant?: GeometryVariant }) {
  return (
    <div aria-hidden="true" className={cn("geo-motif pointer-events-none select-none", VARIANT_CLASS[variant], className)}>
      <div className="geo-glow" />

      <div className="geo-stage">
        {/* Compass-drawn drafting plate */}
        <div className="geo-plate">
          {variant === "octa" ? <OctaPlate /> : variant === "tetra" ? <TetraPlate /> : <CubePlate />}
        </div>

        {/* Three tilted orbit rings */}
        <div className="geo-arm geo-arm--a">
          <span className="geo-ring" />
        </div>
        <div className="geo-arm geo-arm--b">
          <span className="geo-ring" />
        </div>
        <div className="geo-arm geo-arm--c">
          <span className="geo-ring" />
        </div>

        {/* 3D wireframe solid */}
        {variant === "cube" ? (
          <div className="geo-tilt">
            <div className="geo-cube">
              {CUBE_FACES.map((face) => (
                <div key={face} className={`geo-face ${face}`}>
                  <CubeFaceArt />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {variant === "octa" ? (
          <div className="geo-octa-tilt">
            <div className="geo-octa">
              {OCTA_FACES.map((face) => (
                <div
                  key={face.cls}
                  className={`geo-triface geo-octa-face ${face.down ? "geo-tri--down" : "geo-tri--up"} ${face.cls}`}
                >
                  <TriangleFaceArt down={face.down} />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {variant === "tetra" ? (
          <div className="geo-tetra-tilt">
            <div className="geo-tetra">
              {TETRA_FACES.map((face) => (
                <div
                  key={face.cls}
                  className={`geo-triface geo-tetra-face ${face.down ? "geo-tri--down" : "geo-tri--up"} ${face.cls}`}
                >
                  <TriangleFaceArt down={face.down} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Steady ember core at the centre */}
      <span className="geo-core" />

      {/* Plumb line + bob */}
      <span className="geo-plumb" />

      {/* Spirit level vial */}
      <span className="geo-vial" />
    </div>
  )
}
