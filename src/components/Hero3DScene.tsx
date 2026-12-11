import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface Hero3DSceneProps {
  orbitEnabled: boolean;
}

/**
 * Custom .glb swap guide:
 * Place your model in `public/models/titan-artifact.glb`, then uncomment:
 *
 * import { useGLTF } from '@react-three/drei';
 * function CustomModel() {
 *   const { scene } = useGLTF('/models/titan-artifact.glb');
 *   return <primitive object={scene} scale={1.2} />;
 * }
 * // Preload: useGLTF.preload('/models/titan-artifact.glb');
 */

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return isMobile;
}

function TechArtifact({
  mouseRef,
  isMobile,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const baseX = isMobile ? 0 : 1.95;
  const baseY = isMobile ? -0.55 : 0.05;
  const baseScale = isMobile ? 0.72 : 1.05;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Smooth cursor-reactive rotation + subtle positional parallax
    const targetRotY = mouseRef.current.x * 0.55 + t * 0.18;
    const targetRotX = -mouseRef.current.y * 0.32;
    const targetPosX = baseX + mouseRef.current.x * 0.18;
    const targetPosY = baseY + mouseRef.current.y * 0.12;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      0.06
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.06
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetPosX,
      0.05
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetPosY,
      0.05
    );

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.45;
      ring1Ref.current.rotation.x += delta * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.35;
      ring2Ref.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={[baseX, baseY, 0]} scale={baseScale}>
      <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.55}>
        {/* Replace the meshes below with <CustomModel /> when using a .glb file */}
        {/* Inner Glowing Golden Core */}
        <mesh castShadow>
          <icosahedronGeometry args={[0.68, 1]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={0.65}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Wireframe Energy Cage */}
        <mesh>
          <icosahedronGeometry args={[0.84, 1]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#fbbf24"
            emissiveIntensity={0.4}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Outer Gyroscopic Gold Ring */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[1.18, 0.035, 16, 80]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.5}
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>

        {/* Secondary Cyan/Teal Accent Ring */}
        <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.38, 0.02, 16, 80]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={0.85}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      </Float>
    </group>
  );
}

function Pedestal({ isMobile }: { isMobile: boolean }) {
  const posX = isMobile ? 0 : 1.95;
  const posY = isMobile ? -1.95 : -1.55;
  const scale = isMobile ? 0.72 : 1;

  return (
    <group position={[posX, posY, 0]} scale={scale}>
      {/* Top Tier */}
      <mesh position={[0, 0.36, 0]} receiveShadow>
        <cylinderGeometry args={[1.15, 1.25, 0.22, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Glowing Gold Rim */}
      <mesh position={[0, 0.47, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.018, 12, 64]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Middle Tier */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.58, 0.3, 48]} />
        <meshStandardMaterial color="#091318" metalness={0.75} roughness={0.38} />
      </mesh>

      {/* Base Tier */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[1.82, 2.0, 0.36, 48]} />
        <meshStandardMaterial color="#050b0e" metalness={0.65} roughness={0.48} />
      </mesh>
      {/* Subtle Cyan Base Ring */}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.8, 0.015, 12, 64]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#0891b2"
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

function VolumetricBeams() {
  return (
    <group position={[3.8, 3.8, -1.5]} rotation={[0, 0, 0.62]}>
      <mesh>
        <coneGeometry args={[2.8, 11, 32, 1, true]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.055}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.7, 0.2, 0.4]} rotation={[0, 0, -0.08]}>
        <coneGeometry args={[1.6, 10, 32, 1, true]} />
        <meshBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.045}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function Hero3DScene({ orbitEnabled }: Hero3DSceneProps) {
  const isMobile = useIsMobile();
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      className="absolute inset-0 z-0 h-full w-full bg-[#040b0d]"
      aria-hidden="true"
    >
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#040b0d] text-xs font-mono text-amber-300/70">
            INITIALIZING 3D PORTAL...
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.4, 6.2], fov: 45 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#040b0d']} />
          <fog attach="fog" args={['#040b0d', 6.5, 22]} />

          {/* Atmospheric & Spotlight Lighting */}
          <ambientLight intensity={0.35} color="#0e7490" />
          <spotLight
            position={[5, 6, 4]}
            angle={0.45}
            penumbra={0.85}
            intensity={85}
            color="#67e8f9"
            castShadow
          />
          <pointLight position={[2, 1.2, 2.5]} intensity={14} color="#fbbf24" />
          <pointLight position={[-3, -1, -2]} intensity={8} color="#06b6d4" />

          <VolumetricBeams />

          <Sparkles
            count={isMobile ? 55 : 150}
            scale={[14, 9, 8]}
            size={isMobile ? 1.8 : 2.3}
            speed={0.35}
            opacity={0.55}
            color="#bae6fd"
          />

          <TechArtifact mouseRef={mouseRef} isMobile={isMobile} />
          <Pedestal isMobile={isMobile} />

          {orbitEnabled && (
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              maxPolarAngle={Math.PI / 2 + 0.15}
              minPolarAngle={Math.PI / 4}
            />
          )}
        </Canvas>
      </Suspense>
    </div>
  );
}
