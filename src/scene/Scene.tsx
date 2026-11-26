import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, Preload, Stars } from "@react-three/drei";
import { FogExp2 } from "three";
import { useWorld } from "../state/store";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { Veil } from "./sections/Veil";
import { Wardrobe } from "./sections/Wardrobe";
import { IronMigration } from "./sections/IronMigration";
import { DebrisField } from "./sections/DebrisField";
import { Calamity } from "./sections/Calamity";
import { Tetris } from "./sections/Tetris";

function Lighting() {
  const palette = useWorld((s) => s.palette);
  return (
    <>
      <ambientLight intensity={0.35} color={palette.primary} />
      <directionalLight position={[5, 10, 5]} intensity={0.9} color={palette.glow} />
      <pointLight position={[-8, -6, 4]} intensity={0.6} color={palette.accent} distance={30} />
      <hemisphereLight args={[palette.glow, palette.shadow, 0.4]} />
    </>
  );
}

function World() {
  const palette = useWorld((s) => s.palette);
  return (
    <>
      <color attach="background" args={[palette.bg.getStyle()]} />
      <fogExp2 attach="fog" args={[palette.fog.getStyle(), 0.018]} />
      <Lighting />
      <Stars radius={120} depth={60} count={1200} factor={3} fade speed={0.5} />
      <Veil index={0} />
      <Wardrobe index={1} />
      <IronMigration index={2} />
      <DebrisField index={3} />
      <Calamity index={4} />
      <Tetris index={5} />
    </>
  );
}

export function Scene() {
  return (
    <Canvas
      className="canvas-fixed"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 60, near: 0.1, far: 220 }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
    >
      <Suspense fallback={null}>
        <World />
        <CameraRig />
        <Effects />
        <Preload all />
      </Suspense>
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
    </Canvas>
  );
}
