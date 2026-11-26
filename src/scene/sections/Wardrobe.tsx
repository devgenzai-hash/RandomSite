import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";

/**
 * Act 2: Wardrobe of Ghosts.
 * Procedural "garments": tapered cylinders + spheres distorted via
 * sinusoidal vertex offsets in the shader (via onBeforeCompile would be
 * ideal; here we approximate with frame-scaled bones for cheapness).
 */
function Garment({
  seed,
  x,
  z,
  color,
  emissive,
}: {
  seed: number;
  x: number;
  z: number;
  color: string | number;
  emissive: string | number;
}) {
  const g = useRef<Group>(null);
  const sway = useMemo(() => 0.4 + (seed % 100) / 100, [seed]);
  useFrame((state) => {
    if (!g.current) return;
    const t = state.clock.elapsedTime;
    g.current.rotation.z = Math.sin(t * sway + seed) * 0.18;
    g.current.rotation.x = Math.cos(t * sway * 0.7) * 0.05;
    g.current.position.y = MathUtils.lerp(g.current.position.y, Math.sin(t * 0.5 + seed) * 0.2, 0.1);
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={g}>
        {/* hanger bar */}
        <mesh position={[0, 2.4, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.5, 8]} />
          <meshStandardMaterial color="#111" metalness={1} roughness={0.3} />
        </mesh>
        {/* shoulders */}
        <mesh position={[0, 1.7, 0]}>
          <coneGeometry args={[0.9, 0.6, 16, 1, true]} />
          <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.15} roughness={0.85} side={2} />
        </mesh>
        {/* body */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.7, 1.1, 2.2, 16, 1, true]} />
          <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.15} roughness={0.95} side={2} />
        </mesh>
        {/* ghost face */}
        <mesh position={[0, 1.95, 0.01]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#000" emissive="#000" />
        </mesh>
      </group>
    </group>
  );
}

export function Wardrobe({ index }: { index: number }) {
  const y = -index * SECTION_HEIGHT;
  const palette = useWorld((s) => s.palette);
  const rngs = useWorld((s) => s.rngs);

  const garments = useMemo(() => {
    const r = rngs.geometry.fork("wardrobe");
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      x: r.range(-10, 10),
      z: r.range(-10, 6),
      seed: r.int(0, 9999),
      color: palette.all[r.int(0, palette.all.length - 1)].getStyle(),
      emissive: palette.glow.getStyle(),
    }));
  }, [rngs, palette]);

  return (
    <group position={[0, y, 0]}>
      {garments.map((gObj) => (
        <Garment key={gObj.id} {...gObj} />
      ))}
      {/* floor mist */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.5, 0]}>
        <ringGeometry args={[2, 20, 64]} />
        <meshBasicMaterial color={palette.shadow} transparent opacity={0.15} />
      </mesh>
    </group>
  );
}
