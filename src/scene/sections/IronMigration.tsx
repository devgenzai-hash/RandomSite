import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";

/** Tiny low-poly train (locomotive + 2 cars). */
function Train({ color }: { color: string | number }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[2.4, 1.1, 1.1]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[1.3, 0.6, 0]}>
        <boxGeometry args={[0.6, 0.6, 0.9]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[-2.6, 0, 0]}>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[-4.7, 0, 0]}>
        <boxGeometry args={[2, 1, 1]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Low-poly aeroplane. */
function Plane({ color }: { color: string | number }) {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.25, 0.25, 2.4, 12]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh rotation-z={Math.PI / 2}>
        <boxGeometry args={[0.05, 3, 0.6]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[0.05, 0.5, 0.4]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

type Vehicle = {
  kind: "train" | "plane";
  x0: number;
  y: number;
  z: number;
  speed: number;
  color: string;
  scale: number;
  dir: 1 | -1;
};

export function IronMigration({ index }: { index: number }) {
  const y = -index * SECTION_HEIGHT;
  const rngs = useWorld((s) => s.rngs);
  const palette = useWorld((s) => s.palette);

  const vehicles = useMemo<Vehicle[]>(() => {
    const r = rngs.motion.fork("iron");
    return Array.from({ length: 10 }, () => {
      const kind = r.chance(0.5) ? "train" : "plane";
      return {
        kind,
        x0: r.range(-30, 30),
        y: kind === "plane" ? r.range(2, 8) : r.range(-3, -1),
        z: r.range(-15, 8),
        speed: r.range(1, 4) * (r.chance(0.5) ? 1 : -1) * (kind === "plane" ? 1.4 : 0.7),
        color: palette.all[r.int(0, palette.all.length - 1)].getStyle(),
        scale: r.range(0.7, 1.4),
        dir: r.chance(0.5) ? 1 : -1,
      };
    });
  }, [rngs, palette]);

  const refs = useRef<(Group | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    vehicles.forEach((v, i) => {
      const m = refs.current[i];
      if (!m) return;
      const x = ((v.x0 + v.speed * t) % 60 + 90) % 60 - 30;
      m.position.set(x, v.y, v.z);
      m.rotation.y = v.dir > 0 ? 0 : Math.PI;
      if (v.kind === "plane") m.rotation.z = Math.sin(t * 0.5 + i) * 0.1;
    });
  });

  return (
    <group position={[0, y, 0]}>
      {vehicles.map((v, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} scale={v.scale}>
          {v.kind === "train" ? <Train color={v.color} /> : <Plane color={v.color} />}
        </group>
      ))}
    </group>
  );
}
