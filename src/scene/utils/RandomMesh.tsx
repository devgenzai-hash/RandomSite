import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  InstancedMesh,
  Object3D,
  OctahedronGeometry,
  Quaternion,
  SphereGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  Vector3,
  type BufferGeometry,
  type ColorRepresentation,
} from "three";
import type { Rng } from "../../random/prng";

const GEOM_FACTORIES: ((r: Rng) => BufferGeometry)[] = [
  (r) => new BoxGeometry(r.range(0.5, 1.6), r.range(0.5, 1.6), r.range(0.5, 1.6)),
  (r) => new SphereGeometry(r.range(0.4, 1.1), 16, 12),
  (r) => new IcosahedronGeometry(r.range(0.5, 1.1), r.int(0, 1)),
  (r) => new OctahedronGeometry(r.range(0.5, 1.2), 0),
  (r) => new TetrahedronGeometry(r.range(0.5, 1.2), 0),
  (r) => new DodecahedronGeometry(r.range(0.5, 1.1), 0),
  (r) => new TorusGeometry(r.range(0.4, 0.9), r.range(0.1, 0.3), 12, 24),
  (r) => new TorusKnotGeometry(r.range(0.3, 0.7), r.range(0.08, 0.22), 64, 8),
  (r) => new ConeGeometry(r.range(0.4, 0.9), r.range(0.8, 1.6), 16),
  (r) => new CylinderGeometry(r.range(0.2, 0.6), r.range(0.2, 0.6), r.range(0.8, 1.6), 16),
];

export function randomGeometry(r: Rng): BufferGeometry {
  return r.pick(GEOM_FACTORIES)(r);
}

type SwarmProps = {
  count: number;
  geoms: number;       // distinct geometry buckets (each instanced)
  bounds: Vector3;
  center?: [number, number, number];
  rng: Rng;
  colors: ColorRepresentation[];
  spin?: number;       // tumble speed
  drift?: number;      // positional drift amplitude
  emissive?: number;
  metalness?: number;
  roughness?: number;
};

/**
 * A field of N instanced meshes, bucketed across a few geometries so we keep
 * draw calls low while still feeling chaotic. Each instance tumbles around
 * its own axis and drifts on a noisy orbit.
 */
export function Swarm({
  count,
  geoms,
  bounds,
  center = [0, 0, 0],
  rng,
  colors,
  spin = 0.4,
  drift = 0.5,
  emissive = 0.1,
  metalness = 0.1,
  roughness = 0.6,
}: SwarmProps) {
  // Static per-instance data
  const data = useMemo(() => {
    return Array.from({ length: count }, () => ({
      basePos: new Vector3(
        (rng() - 0.5) * bounds.x,
        (rng() - 0.5) * bounds.y,
        (rng() - 0.5) * bounds.z
      ),
      axis: new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
      speed: rng.range(0.2, 1) * spin,
      phase: rng() * Math.PI * 2,
      bucket: rng.int(0, geoms - 1),
      scale: rng.range(0.4, 1.3),
      colorIdx: rng.int(0, colors.length - 1),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, geoms, bounds.x, bounds.y, bounds.z]);

  const buckets = useMemo(
    () => Array.from({ length: geoms }, () => randomGeometry(rng)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [geoms]
  );

  const refs = useRef<(InstancedMesh | null)[]>([]);
  const tmp = useMemo(() => ({
    obj: new Object3D(),
    q: new Quaternion(),
    v: new Vector3(),
  }), []);

  // Initial placement
  useMemo(() => {
    refs.current.forEach((mesh, b) => {
      if (!mesh) return;
      let i = 0;
      for (const d of data) {
        if (d.bucket !== b) continue;
        tmp.obj.position.copy(d.basePos);
        tmp.obj.scale.setScalar(d.scale);
        tmp.obj.rotation.set(d.phase, d.phase * 1.3, d.phase * 0.7);
        tmp.obj.updateMatrix();
        mesh.setMatrixAt(i, tmp.obj.matrix);
        i++;
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, buckets]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, b) => {
      if (!mesh) return;
      let i = 0;
      for (const d of data) {
        if (d.bucket !== b) continue;
        const wob = drift;
        tmp.v.set(
          d.basePos.x + Math.sin(t * d.speed + d.phase) * wob,
          d.basePos.y + Math.cos(t * d.speed * 0.8 + d.phase) * wob,
          d.basePos.z + Math.sin(t * d.speed * 0.6 + d.phase * 1.5) * wob
        );
        tmp.q.setFromAxisAngle(d.axis, t * d.speed + d.phase);
        tmp.obj.position.copy(tmp.v);
        tmp.obj.quaternion.copy(tmp.q);
        tmp.obj.scale.setScalar(d.scale);
        tmp.obj.updateMatrix();
        mesh.setMatrixAt(i, tmp.obj.matrix);
        i++;
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  });

  // Count per bucket
  const counts = useMemo(() => {
    const c = new Array(geoms).fill(0);
    for (const d of data) c[d.bucket]++;
    return c;
  }, [data, geoms]);

  return (
    <group position={center}>
      {buckets.map((geo, b) => {
        const color = colors[b % colors.length];
        return (
          <instancedMesh
            key={b}
            ref={(el) => (refs.current[b] = el)}
            args={[geo, undefined, counts[b]]}
            castShadow={false}
            receiveShadow={false}
            frustumCulled
          >
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissive}
              metalness={metalness}
              roughness={roughness}
            />
          </instancedMesh>
        );
      })}
    </group>
  );
}
