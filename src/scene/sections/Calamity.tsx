import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, Vector3 } from "three";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";
import { Swarm } from "../utils/RandomMesh";

/**
 * Act 5: Calamity. Big ring of falling debris around the camera path,
 * with progressive Y-velocity so it looks like everything is dropping
 * into the void at the climax of the scroll.
 */
export function Calamity({ index }: { index: number }) {
  const y = -index * SECTION_HEIGHT;
  const rngs = useWorld((s) => s.rngs);
  const palette = useWorld((s) => s.palette);
  const scroll = useWorld((s) => s.scroll);
  const pulse = useWorld((s) => s.pulseCalamity);

  // Continuously falling pillars to imply earthquake.
  const pillars = useMemo(() => {
    const r = rngs.geometry.fork("calamity");
    return Array.from({ length: 30 }, () => ({
      x: r.range(-18, 18),
      z: r.range(-12, 6),
      h: r.range(2, 10),
      w: r.range(0.4, 1.2),
      color: palette.all[r.int(0, palette.all.length - 1)].getStyle(),
      speed: r.range(0.3, 1.2),
      phase: r.range(0, Math.PI * 2),
    }));
  }, [rngs, palette]);

  const ref = useRef<Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    // Bias: trigger an automatic calamity pulse once when user is inside this act.
    if (scroll > 0.75 && scroll < 0.92 && !ref.current.userData.fired) {
      ref.current.userData.fired = true;
      pulse(2200);
    }
    if (scroll < 0.65 || scroll > 0.95) ref.current.userData.fired = false;

    ref.current.children.forEach((c, i) => {
      const p = pillars[i];
      if (!p) return;
      c.position.y = -p.h / 2 + Math.sin(t * p.speed + p.phase) * 0.4;
      c.rotation.y = Math.sin(t * p.speed * 0.5 + p.phase) * 0.08;
    });
  });

  return (
    <group position={[0, y, 0]}>
      <group ref={ref}>
        {pillars.map((p, i) => (
          <mesh key={i} position={[p.x, -p.h / 2, p.z]}>
            <boxGeometry args={[p.w, p.h, p.w]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.color}
              emissiveIntensity={0.2}
              metalness={0.4}
              roughness={0.6}
            />
          </mesh>
        ))}
      </group>
      <Swarm
        count={180}
        geoms={5}
        bounds={new Vector3(30, 18, 22)}
        rng={rngs.geometry.fork("calamity-swarm")}
        colors={palette.all}
        spin={1.4}
        drift={2.2}
        emissive={0.4}
      />
    </group>
  );
}
