import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, ShaderMaterial, Vector3, DoubleSide } from "three";
import { useWorld } from "../../state/store";
import { voidFrag, voidVert } from "./voidShader";

type Props = {
  /** plane size in world units */
  size?: [number, number];
  /** local position */
  position?: [number, number, number];
};

/**
 * A square plane rendered with a procedural fragment shader. The visual
 * mode and parameters are picked once from the seeded RNG so every visit
 * gets a different backdrop, but it's stable for that visit.
 */
export function ShaderBackdrop({ size = [60, 60], position = [0, 0, -18] }: Props) {
  const rngs = useWorld((s) => s.rngs);
  const palette = useWorld((s) => s.palette);

  // Seeded once per visit.
  const params = useMemo(() => {
    const r = rngs.fx.fork("shader-backdrop");
    return {
      mode: r.int(0, 3),
      freq: r.range(1.5, 5.0),
      distort: r.range(0.15, 1.4),
      speed: r.range(0.15, 0.7),
      contrast: r.range(0.7, 1.4),
      // pick which palette stops fill which role
      a: palette.all[r.int(0, palette.all.length - 1)],
      b: palette.all[r.int(0, palette.all.length - 1)],
      c: palette.all[r.int(0, palette.all.length - 1)],
    };
  }, [rngs, palette]);

  // Build uniforms once; only uTime mutates per frame.
  const uniforms = useMemo(
    () => ({
      uTime:     { value: 0 },
      uMode:     { value: params.mode },
      uFreq:     { value: params.freq },
      uDistort:  { value: params.distort },
      uSpeed:    { value: params.speed },
      uContrast: { value: params.contrast },
      uColorA:   { value: new Vector3(params.a.r, params.a.g, params.a.b) },
      uColorB:   { value: new Vector3(params.b.r, params.b.g, params.b.b) },
      uColorC:   { value: new Vector3(params.c.r, params.c.g, params.c.b) },
      uColorBg:  { value: new Vector3(palette.bg.r, palette.bg.g, palette.bg.b) },
    }),
    [params, palette.bg]
  );

  const matRef = useRef<ShaderMaterial>(null);
  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <shaderMaterial
        ref={matRef}
        vertexShader={voidVert}
        fragmentShader={voidFrag}
        uniforms={uniforms}
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// keep Color import meaningful for type users
export type { Color };
