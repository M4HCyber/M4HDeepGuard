import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * ParticleNetwork — an ambient network-topology visualization: nodes
 * (instanced spheres, one draw call) connected by lines that fade in/out,
 * with a gentle overall drift.
 *
 * Node positions are seeded deterministically (not Math.random() per
 * frame) so the layout reads as "designed" rather than noisy, and only
 * recomputed once via useMemo.
 */
export function ParticleNetwork({
  nodeCount = 40,
  radius = 6,
  color = "#65DCD5",
  lineColor = "#43637E",
}) {
  const instancedRef = useRef();
  const linesRef = useRef();
  const groupRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Deterministic seeded layout using a simple LCG so it's reproducible
  // (avoids "random chaos" the brief explicitly warns against).
  const nodes = useMemo(() => {
    let seed = 42;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: nodeCount }, () => {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = radius * (0.5 + rand() * 0.5);
      return {
        position: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta) * 0.5, // flatten vertically
          r * Math.cos(phi)
        ),
        phase: rand() * Math.PI * 2,
        speed: 0.15 + rand() * 0.15,
      };
    });
  }, [nodeCount, radius]);

  // Precompute connections: each node links to its 2 nearest neighbors,
  // producing an "intelligent" mesh-like topology rather than random noise.
  const connections = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < nodes.length; i++) {
      const distances = nodes
        .map((n, j) => ({ j, d: nodes[i].position.distanceTo(n.position) }))
        .filter((n) => n.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      distances.forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!pairs.find((p) => p.key === key)) {
          pairs.push({ key, a: i, b: j });
        }
      });
    }
    return pairs;
  }, [nodes]);

  const linePositions = useMemo(() => {
    const positions = new Float32Array(connections.length * 2 * 3);
    connections.forEach((conn, i) => {
      const a = nodes[conn.a].position;
      const b = nodes[conn.b].position;
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    });
    return positions;
  }, [connections, nodes]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (instancedRef.current) {
      nodes.forEach((node, i) => {
        const pulse = 1 + Math.sin(t * node.speed + node.phase) * 0.15;
        dummy.position.copy(node.position);
        dummy.scale.setScalar(0.05 * pulse);
        dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, dummy.matrix);
      });
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (linesRef.current) {
      linesRef.current.material.opacity = 0.15 + Math.sin(t * 0.3) * 0.05;
    }

    if (groupRef.current) {
      // Gentle overall drift, not per-frame chaos.
      groupRef.current.rotation.y = t * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={instancedRef} args={[null, null, nodes.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </instancedMesh>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={lineColor} transparent opacity={0.15} />
      </lineSegments>
    </group>
  );
}
