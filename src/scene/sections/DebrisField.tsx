import { useMemo, useState } from "react";
import { Vector3 } from "three";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";
import { Swarm } from "../utils/RandomMesh";

/**
 * Act 4: massive debris field. A hidden pure-black cube is the easter egg —
 * click it and a sigil prints to the console.
 */
export function DebrisField({ index }: { index: number }) {
  const y = -index * SECTION_HEIGHT;
  const rngs = useWorld((s) => s.rngs);
  const palette = useWorld((s) => s.palette);
  const extra = useWorld((s) => s.extraDebris);

  const eggPos = useMemo(() => {
    const r = rngs.eggs;
    return [r.range(-12, 12), r.range(-6, 6), r.range(-8, 4)] as [number, number, number];
  }, [rngs]);

  const [found, setFound] = useState(false);

  return (
    <group position={[0, y, 0]}>
      <Swarm
        count={260 + extra}
        geoms={6}
        bounds={new Vector3(40, 22, 28)}
        rng={rngs.geometry.fork("debris")}
        colors={palette.all}
        spin={0.6}
        drift={1.2}
        emissive={0.25}
      />
      {/* hidden egg */}
      <mesh
        position={eggPos}
        onClick={(e) => {
          e.stopPropagation();
          setFound(true);
          // eslint-disable-next-line no-console
          console.log(
            "%c⌬ THE VEIL ACKNOWLEDGES YOU ⌬",
            "background:#000;color:#fff;padding:6px 12px;letter-spacing:.3em;font-family:monospace"
          );
        }}
      >
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial
          color={found ? "#fff" : "#000"}
          emissive={found ? "#fff" : "#000"}
          emissiveIntensity={found ? 1 : 0}
          roughness={0.2}
          metalness={1}
        />
      </mesh>
    </group>
  );
}
