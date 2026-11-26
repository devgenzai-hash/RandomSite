import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";
import type { Rng } from "../../random/prng";
import type { Palette } from "../../random/palette";
import { Text } from "@react-three/drei";

/**
 * Act 6: 3D TETRIS-OF-THE-VOID.
 *
 * Classic 7 tetrominos are replaced with seeded random polycubes (3–5 cubes
 * each) so every visit gets its own piece set. Pieces auto-drop; once the
 * camera scrolls into this section, keys take control:
 *   A/D or ←/→  move X
 *   W/S or ↑/↓  move Z
 *   Q / E       rotate around Y / X
 *   Space       hard-drop
 */

const WX = 5; // well width  (x)
const WZ = 5; // well depth  (z)
const WY = 12; // well height (y)
const TOTAL_ACTS = 6;

type Coord = [number, number, number];
type Shape = { cells: Coord[]; color: string };
type Current = { shape: Shape; cells: Coord[]; x: number; y: number; z: number };

type GameState = {
  locked: Map<string, string>; // "x,y,z" -> css color
  current: Current | null;
  score: number;
};

// ---------- shape generation ----------
function genShapes(rng: Rng, palette: Palette): Shape[] {
  const colors = palette.all.map((c) => c.getStyle());
  const dirs: Coord[] = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1],
  ];
  const out: Shape[] = [];
  for (let i = 0; i < 7; i++) {
    const len = rng.int(3, 5);
    const cells: Coord[] = [[0, 0, 0]];
    const used = new Set<string>(["0,0,0"]);
    let guard = 0;
    while (cells.length < len && guard++ < 50) {
      const base = cells[rng.int(0, cells.length - 1)];
      const d = rng.pick(dirs);
      const n: Coord = [base[0] + d[0], base[1] + d[1], base[2] + d[2]];
      const k = n.join(",");
      if (!used.has(k)) { used.add(k); cells.push(n); }
    }
    out.push({ cells, color: colors[i % colors.length] });
  }
  return out;
}

const rotateY = (cs: Coord[]): Coord[] => cs.map(([x, y, z]) => [-z, y, x] as Coord);
const rotateX = (cs: Coord[]): Coord[] => cs.map(([x, y, z]) => [x, -z, y] as Coord);

function fits(cells: Coord[], px: number, py: number, pz: number, locked: Map<string, string>): boolean {
  for (const [x, y, z] of cells) {
    const ax = px + x, ay = py + y, az = pz + z;
    if (ax < 0 || ax >= WX) return false;
    if (az < 0 || az >= WZ) return false;
    if (ay < 0) return false;
    if (ay >= WY) continue; // pieces may spawn above the ceiling
    if (locked.has(`${ax},${ay},${az}`)) return false;
  }
  return true;
}

// ---------- component ----------
export function Tetris({ index }: { index: number }) {
  const yPos = -index * SECTION_HEIGHT;
  const rngs = useWorld((s) => s.rngs);
  const palette = useWorld((s) => s.palette);

  const shapes = useMemo(
    () => genShapes(rngs.geometry.fork("tetris"), palette),
    [rngs, palette]
  );

  const game = useRef<GameState>({ locked: new Map(), current: null, score: 0 });
  const [, setRev] = useState(0);
  const dirty = () => setRev((v) => v + 1);

  // (Re)spawn whenever the seed/shape-set changes
  useEffect(() => {
    game.current = { locked: new Map(), current: null, score: 0 };
    spawn();
    dirty();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapes]);

  function spawn() {
    if (!shapes.length) return;
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    let cells = shape.cells.slice();
    const rots = Math.floor(Math.random() * 4);
    for (let i = 0; i < rots; i++) cells = rotateY(cells);
    const x = Math.floor(WX / 2);
    const z = Math.floor(WZ / 2);
    const y = WY - 1;
    if (!fits(cells, x, y, z, game.current.locked)) {
      // game over → soft reset
      game.current.locked.clear();
      game.current.score = 0;
    }
    game.current.current = { shape, cells, x, y, z };
  }

  function tryMove(dx: number, dy: number, dz: number): boolean {
    const c = game.current.current; if (!c) return false;
    const nx = c.x + dx, ny = c.y + dy, nz = c.z + dz;
    if (fits(c.cells, nx, ny, nz, game.current.locked)) {
      c.x = nx; c.y = ny; c.z = nz;
      return true;
    }
    return false;
  }

  function tryRotate(axis: "x" | "y"): boolean {
    const c = game.current.current; if (!c) return false;
    const next = axis === "y" ? rotateY(c.cells) : rotateX(c.cells);
    if (fits(next, c.x, c.y, c.z, game.current.locked)) {
      c.cells = next;
      return true;
    }
    return false;
  }

  function lockPiece() {
    const c = game.current.current; if (!c) return;
    for (const [x, y, z] of c.cells) {
      const ax = c.x + x, ay = c.y + y, az = c.z + z;
      if (ay >= WY) { // overflow → reset
        game.current.locked.clear();
        game.current.score = 0;
        spawn();
        return;
      }
      game.current.locked.set(`${ax},${ay},${az}`, c.shape.color);
    }
    clearLayers();
    spawn();
  }

  function clearLayers() {
    for (let y = 0; y < WY; y++) {
      let full = true;
      for (let x = 0; x < WX && full; x++) {
        for (let z = 0; z < WZ && full; z++) {
          if (!game.current.locked.has(`${x},${y},${z}`)) full = false;
        }
      }
      if (!full) continue;
      const next = new Map<string, string>();
      for (const [k, col] of game.current.locked) {
        const [xs, ys, zs] = k.split(",").map(Number);
        if (ys === y) continue;
        const ny = ys > y ? ys - 1 : ys;
        next.set(`${xs},${ny},${zs}`, col);
      }
      game.current.locked = next;
      game.current.score += WX * WZ;
      y--; // re-check current layer after shift
    }
  }

  // ---------- game tick ----------
  const fallTimer = useRef(0);
  const fallInterval = useRef(0.7);
  useFrame((_, dt) => {
    fallTimer.current += dt;
    if (fallTimer.current >= fallInterval.current) {
      fallTimer.current = 0;
      if (!tryMove(0, -1, 0)) lockPiece();
      dirty();
    }
  });

  // ---------- keyboard ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      // Only active when scrolled into this section
      const scroll = useWorld.getState().scroll;
      const min = (index - 0.5) / (TOTAL_ACTS - 1);
      if (scroll < min) return;

      let changed = false;
      switch (e.key.toLowerCase()) {
        case "a": case "arrowleft":  changed = tryMove(-1, 0, 0); break;
        case "d": case "arrowright": changed = tryMove(1, 0, 0); break;
        case "w": case "arrowup":    changed = tryMove(0, 0, -1); break;
        case "s": case "arrowdown":  changed = tryMove(0, 0, 1); break;
        case "q": changed = tryRotate("y"); break;
        case "e": changed = tryRotate("x"); break;
        case " ":
          while (tryMove(0, -1, 0)) { /* keep dropping */ }
          lockPiece();
          changed = true;
          e.preventDefault();
          break;
      }
      if (changed) dirty();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // ---------- render ----------
  // Center the well around y=0 so the camera (which already pans to this act) frames it.
  const wellOffsetY = -WY / 2 + 0.5;
  const cur = game.current.current;
  const wellColor = palette.glow.getStyle();
  const floorColor = palette.shadow.getStyle();

  return (
    <group position={[0, yPos, 0]}>
      <group position={[0, wellOffsetY, 0]}>
        {/* floor */}
        <mesh position={[0, -0.55, 0]}>
          <boxGeometry args={[WX + 0.4, 0.1, WZ + 0.4]} />
          <meshStandardMaterial color={floorColor} roughness={0.85} metalness={0.2} />
        </mesh>

        {/* well wireframe */}
        <mesh position={[0, WY / 2 - 0.5, 0]}>
          <boxGeometry args={[WX, WY, WZ]} />
          <meshBasicMaterial wireframe color={wellColor} transparent opacity={0.25} />
        </mesh>

        {/* locked blocks */}
        {Array.from(game.current.locked.entries()).map(([k, col]) => {
          const [x, y, z] = k.split(",").map(Number);
          return (
            <mesh key={k} position={[x - (WX - 1) / 2, y, z - (WZ - 1) / 2]}>
              <boxGeometry args={[0.92, 0.92, 0.92]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={0.25}
                metalness={0.3}
                roughness={0.55}
              />
            </mesh>
          );
        })}

        {/* current falling piece */}
        {cur && cur.cells.map(([x, y, z], i) => (
          <mesh
            key={i}
            position={[cur.x + x - (WX - 1) / 2, cur.y + y, cur.z + z - (WZ - 1) / 2]}
          >
            <boxGeometry args={[0.92, 0.92, 0.92]} />
            <meshStandardMaterial
              color={cur.shape.color}
              emissive={cur.shape.color}
              emissiveIntensity={0.7}
              metalness={0.4}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* HUD text */}
      <Text
        position={[0, WY / 2 + 1, 0]}
        fontSize={0.55}
        color={palette.primary.getStyle()}
        anchorX="center"
        anchorY="middle"
      >
        {`VOIDRIS · SCORE ${game.current.score}`}
      </Text>
      <Text
        position={[0, -WY / 2 - 0.8, 0]}
        fontSize={0.32}
        color={palette.accent.getStyle()}
        anchorX="center"
        anchorY="middle"
      >
        WASD / ←→↑↓  move   ·   Q E  rotate   ·   SPACE  drop
      </Text>
    </group>
  );
}
