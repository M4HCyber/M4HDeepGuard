import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ScanGrid({ color = "#65DCD5" }) {
  const gridRef = useRef();
  const laserRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (gridRef.current) {
      gridRef.current.rotation.x = -1.2 + Math.sin(t * 0.1) * 0.03;
    }
    if (laserRef.current) {
      // Sweep the laser plane up and down across the grid, looping smoothly.
      laserRef.current.position.y = ((t * 0.6) % 2) - 1;
      laserRef.current.material.opacity = 0.5 + Math.sin(t * 3) * 0.15;
    }
  });

  return (
    <group>
      <gridHelper ref={gridRef} args={[4, 24, color, color]} position={[0, -0.3, 0]} />
      <mesh ref={laserRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 0.06]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color={color} position={[0, 1, 1]} intensity={1.2} distance={5} />
    </group>
  );
}

/**
 * ScanningVisualization — small Canvas showing an animated grid being
 * swept by a scan laser, communicating "AI is actively analyzing this
 * file right now" without a literal progress percentage.
 */
export function ScanningVisualization() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.4, 2.6], fov: 50 }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.3} />
        <ScanGrid />
      </Suspense>
    </Canvas>
  );
}
