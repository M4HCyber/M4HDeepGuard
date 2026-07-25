import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";

function SpinningCore() {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.8;
      ref.current.rotation.x += delta * 0.3;
    }
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1, 3]} />
      <MeshDistortMaterial
        color="#65DCD5"
        emissive="#65DCD5"
        emissiveIntensity={0.5}
        roughness={0.2}
        metalness={0.6}
        distort={0.35}
        speed={3}
      />
    </mesh>
  );
}

/**
 * MiniAICoreScene — a small, cheap Canvas (no post-processing, no
 * particle network) suitable for loading screens where the full
 * HeroScene would be overkill.
 */
export function MiniAICoreScene() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 3], fov: 45 }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <pointLight position={[2, 2, 2]} intensity={1.5} color="#D9FFF4" />
        <SpinningCore />
      </Suspense>
    </Canvas>
  );
}
