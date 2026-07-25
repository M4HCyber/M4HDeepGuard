import { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * BrokenNetwork — a handful of nodes that were once connected, now
 * drifting apart with flickering, intermittent connection lines. Reads
 * as "disconnected" rather than "broken/glitchy for its own sake."
 */
function BrokenNetwork({ color = "#65DCD5", secondaryColor = "#ef4444" }) {
  const groupRef = useRef();
  const linesRef = useRef();

  const nodes = useMemo(() => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: 7 }, (_, i) => ({
      basePosition: new THREE.Vector3(
        (rand() - 0.5) * 4,
        (rand() - 0.5) * 2.5,
        (rand() - 0.5) * 2
      ),
      driftSeed: rand() * Math.PI * 2,
      driftSpeed: 0.15 + rand() * 0.1,
    }));
  }, []);

  // A few nodes stay "connected" (flickering), most drift away disconnected.
  const connectionIndices = [
    [0, 1],
    [1, 2],
  ];

  const positionsRef = useRef(nodes.map((n) => n.basePosition.clone()));

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.children.forEach((mesh, i) => {
        const node = nodes[i];
        if (!node) return;
        const drift = new THREE.Vector3(
          Math.sin(t * node.driftSpeed + node.driftSeed) * 0.3,
          Math.cos(t * node.driftSpeed * 0.8 + node.driftSeed) * 0.2,
          Math.sin(t * node.driftSpeed * 0.5 + node.driftSeed) * 0.2
        );
        const pos = node.basePosition.clone().add(drift);
        mesh.position.copy(pos);
        positionsRef.current[i] = pos;
      });
    }

    if (linesRef.current) {
      // Flicker: connections randomly drop out and reappear, like a lost signal.
      const flicker = Math.sin(t * 4) > 0.3 ? 0.4 : 0.05;
      linesRef.current.material.opacity = flicker;

      const positions = linesRef.current.geometry.attributes.position.array;
      connectionIndices.forEach(([a, b], i) => {
        const pa = positionsRef.current[a];
        const pb = positionsRef.current[b];
        positions.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
      });
      linesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const linePositions = useMemo(
    () => new Float32Array(connectionIndices.length * 2 * 3),
    []
  );

  return (
    <group>
      <group ref={groupRef}>
        {nodes.map((node, i) => (
          <mesh key={i} position={node.basePosition}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshBasicMaterial
              color={i === 3 ? secondaryColor : color}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}
      </group>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={secondaryColor} transparent opacity={0.3} />
      </lineSegments>
      <pointLight color={color} position={[0, 0, 2]} intensity={1.5} distance={6} />
    </group>
  );
}

export function NotFoundScene() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 45 }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.3} />
        <BrokenNetwork />
      </Suspense>
    </Canvas>
  );
}
