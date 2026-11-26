import { Float, Text3D, Center } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import { useWorld } from "../../state/store";
import { SECTION_HEIGHT } from "../CameraRig";
import { Swarm } from "../utils/RandomMesh";
import { ShaderBackdrop } from "../shaders/ShaderBackdrop";
import { Vector3 } from "three";

/** Act 1: brand wordmark + shard halo. */
export function Veil({ index }: { index: number }) {
  const y = -index * SECTION_HEIGHT;
  const palette = useWorld((s) => s.palette);
  const rngs = useWorld((s) => s.rngs);
  const ref = useRef<Group>(null);

  const flickerSpeed = useMemo(() => 4 + rngs.fx() * 6, [rngs]);
  const breathe = useMemo(() => 0.4 + rngs.motion() * 0.8, [rngs]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const flick = Math.sin(t * flickerSpeed) > 0.93 ? 0.2 : 1;
    ref.current.scale.setScalar(MathUtils.lerp(ref.current.scale.x, flick, 0.3));
    ref.current.rotation.y = Math.sin(t * 0.2) * 0.15;
    ref.current.position.y = y + Math.sin(t * breathe) * 0.2;
  });

  return (
    <group position={[0, y, 0]}>
      {/* Procedural shader curtain hung behind the wordmark. */}
      <ShaderBackdrop size={[80, 50]} position={[0, 0, -20]} />

      <group ref={ref}>
        <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}>
          <Center>
            {/* drei's Text3D needs a font; fall back to mesh text if absent. */}
            <Text3D
              font="https://threejs.org/examples/fonts/helvetiker_bold.typeface.json"
              size={2.4}
              height={0.4}
              curveSegments={6}
              bevelEnabled
              bevelThickness={0.08}
              bevelSize={0.04}
              bevelSegments={3}
            >
              VOIDVEIL
              <meshStandardMaterial
                color={palette.primary}
                emissive={palette.glow}
                emissiveIntensity={0.6}
                metalness={0.5}
                roughness={0.25}
              />
            </Text3D>
          </Center>
        </Float>
      </group>

      <Swarm
        count={120}
        geoms={4}
        bounds={new Vector3(28, 14, 18)}
        rng={rngs.geometry}
        colors={palette.all}
        spin={0.3}
        drift={0.6}
        emissive={0.3}
      />
    </group>
  );
}
