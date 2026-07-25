import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Icosahedron } from "@react-three/drei";
import * as THREE from "three";

/**
 * AICore — the central hero object. An icosahedral "core" with a soft
 * distorting shell (suggesting active analysis) plus a wireframe outer
 * shield, gently rotating and reacting to mouse position and page scroll.
 *
 * Kept intentionally simple geometrically (low poly counts, two meshes,
 * no textures) so it stays performant on low-end devices.
 */
export function AICore({
  scrollProgress = 0,
  accentColor = "#65DCD5",
  secondaryColor = "#43637E",
  interactive = true,
  intensity = 1,
}) {
  const groupRef = useRef();
  const coreRef = useRef();
  const shieldRef = useRef();
  const { pointer } = useThree();

  const targetRotation = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Mouse parallax: subtle, capped rotation offset toward pointer position.
    // Disabled entirely for calmer, ambient placements (e.g. hero background).
    if (interactive) {
      targetRotation.current.x = pointer.y * 0.15 * intensity;
      targetRotation.current.y = pointer.x * 0.2 * intensity;
    }

    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotation.current.x + scrollProgress * 0.6,
      0.04
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotation.current.y,
      0.04
    );

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.15 * intensity;
      coreRef.current.rotation.z += delta * 0.05 * intensity;
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y -= delta * 0.08 * intensity;
    }

    // Gentle scroll-driven scale/depth shift for a cinematic feel.
    const scale = 1 - Math.min(scrollProgress, 1) * 0.25;
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, scale, 0.05));
  });

  return (
    <Float speed={1.4 * intensity} rotationIntensity={0.25 * intensity} floatIntensity={0.6 * intensity}>
      <group ref={groupRef}>
        {/* Distorting inner core: suggests active neural computation */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.1, 4]} />
          <MeshDistortMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.4}
            roughness={0.15}
            metalness={0.6}
            distort={0.28}
            speed={1.6 * intensity}
          />
        </mesh>

        {/* Outer wireframe shield: cybersecurity motif */}
        <mesh ref={shieldRef} scale={1.55}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color={secondaryColor} wireframe transparent opacity={0.35} />
        </mesh>

        <pointLight color={accentColor} intensity={2.2} distance={6} decay={2} />
      </group>
    </Float>
  );
}

/**
 * Tracks normalized scroll progress (0-1) of a container element, used to
 * drive the AICore's scroll-reactive rotation/scale.
 */
export function useScrollProgress(ref, maxScroll = 800) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY;
      setProgress(Math.min(scrollTop / maxScroll, 1));
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [maxScroll]);

  return progress;
}
