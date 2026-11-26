import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, Vector3 } from "three";
import { useWorld } from "../state/store";

/**
 * Camera flies along Y as the user scrolls. We map scroll∈[0,1] to
 * Y∈[0, -SECTION_HEIGHT*4]. Per-visit noise gives breathing micro-motion;
 * calamity adds proper shake.
 */
export const SECTION_HEIGHT = 40;

export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const scroll = useWorld((s) => s.scroll);
  const calamity = useWorld((s) => s.calamity);
  const rngs = useWorld((s) => s.rngs);

  const params = useRef({
    breath: 0.4 + rngs.motion() * 0.6,
    swayX: (rngs.motion() - 0.5) * 1.5,
    swayZ: 6 + rngs.motion() * 4,
    tilt: (rngs.motion() - 0.5) * 0.2,
  }).current;

  const target = useRef(new Vector3());

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const total = SECTION_HEIGHT * 5; // 6 acts → 5 gaps
    const y = -scroll * total;

    const shake = calamity * 0.8;
    const breath = Math.sin(t * params.breath) * 0.3;

    target.current.set(
      params.swayX + Math.sin(t * 0.4) * 0.6 + (Math.random() - 0.5) * shake,
      y + breath + (Math.random() - 0.5) * shake,
      params.swayZ + Math.cos(t * 0.3) * 0.6 + (Math.random() - 0.5) * shake
    );

    camera.position.lerp(target.current, 1 - Math.pow(0.001, dt));
    camera.rotation.z = MathUtils.lerp(
      camera.rotation.z,
      params.tilt + (Math.random() - 0.5) * shake * 0.2,
      0.1
    );
    camera.lookAt(0, y - 4, 0);
  });

  return null;
}
