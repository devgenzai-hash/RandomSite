import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette, Glitch } from "@react-three/postprocessing";
import { BlendFunction, GlitchMode } from "postprocessing";
import { Vector2 } from "three";
import { useMemo } from "react";
import { useWorld } from "../state/store";

/**
 * Post-processing cocktail. Intensities seeded per visit; calamity pulse
 * temporarily ramps everything up; void mode flips the noise blend.
 */
export function Effects() {
  const rngs = useWorld((s) => s.rngs);
  const calamity = useWorld((s) => s.calamity);
  const voidMode = useWorld((s) => s.voidMode);

  const cfg = useMemo(() => {
    const r = rngs.fx;
    return {
      bloom: 0.4 + r() * 0.9,
      chroma: 0.0008 + r() * 0.0035,
      noise: 0.02 + r() * 0.06,
      vignette: 0.35 + r() * 0.35,
      glitchActive: r.chance(0.4),
    };
  }, [rngs]);

  const chromaOffset = useMemo(
    () => new Vector2(cfg.chroma, cfg.chroma),
    [cfg.chroma]
  );

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={cfg.bloom + calamity * 1.5}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <ChromaticAberration
        offset={chromaOffset}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise
        premultiply
        opacity={cfg.noise + calamity * 0.3}
        blendFunction={voidMode ? BlendFunction.DIFFERENCE : BlendFunction.SOFT_LIGHT}
      />
      <Vignette eskil={false} offset={0.15} darkness={cfg.vignette} />
      <Glitch
        delay={new Vector2(2, 6)}
        duration={new Vector2(0.1, 0.4)}
        strength={new Vector2(0.05 + calamity * 0.4, 0.2 + calamity * 0.7)}
        mode={calamity > 0.2 ? GlitchMode.CONSTANT_MILD : GlitchMode.SPORADIC}
        active={cfg.glitchActive || calamity > 0.05}
        ratio={0.85}
      />
    </EffectComposer>
  );
}
