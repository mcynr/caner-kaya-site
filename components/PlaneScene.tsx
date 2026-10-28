"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, useGLTF } from "@react-three/drei";
import { Box3, Vector3, type Group } from "three";

// ================== AYARLAR ==================
// Kendi uçak modelinizi public/models klasörüne bu adla koyun:
const MODEL_URL = "/models/model.glb";

// Model ekranda ne kadar büyük görünsün (en uzun kenarı bu boyuta ölçeklenir)
const MODEL_SIZE = 4;
// Model yan/ters duruyorsa buradan düzeltin (radyan: Math.PI = 180°, Math.PI / 2 = 90°)
const MODEL_ROTATION: [number, number, number] = [0, 0, 0];
// Kendi kendine dönsün mü?
const AUTO_SPIN = true;
const SPIN_SPEED = 0.35;
// =============================================

/** Kullanıcının .glb modeli: otomatik ortalanır ve boyutlandırılır */
function CustomModel() {
  const { scene } = useGLTF(MODEL_URL);

  const { object, scale, offset } = useMemo(() => {
    const object = scene.clone(true);
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const maxSide = Math.max(size.x, size.y, size.z) || 1;
    return { object, scale: MODEL_SIZE / maxSide, offset: center.multiplyScalar(-1) };
  }, [scene]);

  return (
    <group scale={scale} rotation={MODEL_ROTATION}>
      <primitive object={object} position={offset} />
    </group>
  );
}

/** Model yoksa gösterilen basit yedek uçak */
function FallbackAirplane() {
  return (
    <group scale={0.9}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.32, 3, 8, 24]} />
        <meshStandardMaterial color="#f5f3ee" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0.1, 0, 0]}>
        <boxGeometry args={[0.8, 0.06, 4.2]} />
        <meshStandardMaterial color="#e9e6df" roughness={0.4} />
      </mesh>
      <mesh position={[-1.55, 0.05, 0]}>
        <boxGeometry args={[0.45, 0.05, 1.5]} />
        <meshStandardMaterial color="#e9e6df" roughness={0.4} />
      </mesh>
      <mesh position={[-1.6, 0.55, 0]}>
        <boxGeometry args={[0.55, 0.85, 0.06]} />
        <meshStandardMaterial color="#ff5a1f" roughness={0.3} />
      </mesh>
      {[-1.1, 1.1].map((z) => (
        <mesh key={z} position={[0.35, -0.22, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.6, 20]} />
          <meshStandardMaterial color="#2a2a2e" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/** Model dosyası bozuksa sayfa çökmesin, yedek uçak gösterilsin */
class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D model yüklenemedi, yedek uçak gösteriliyor:", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Spinner({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    if (AUTO_SPIN) ref.current.rotation.y = t * SPIN_SPEED;
    ref.current.rotation.z = Math.sin(t * 0.8) * 0.08;
  });
  return <group ref={ref}>{children}</group>;
}

export default function PlaneScene() {
  // Önce model dosyası var mı diye bakılır; yoksa yedek uçak kullanılır
  const [hasModel, setHasModel] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch(MODEL_URL, { method: "HEAD" })
      .then((res) => active && setHasModel(res.ok))
      .catch(() => active && setHasModel(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <Canvas camera={{ position: [0, 1.2, 6], fov: 42 }} dpr={[1, 2]}>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#ffffff", "#1a1a1f", 0.6]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-5, -2, -4]} intensity={0.5} color="#ff5a1f" />

      <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.8}>
        <Spinner>
          {hasModel === true && (
            <ModelErrorBoundary fallback={<FallbackAirplane />}>
              <Suspense fallback={null}>
                <CustomModel />
              </Suspense>
            </ModelErrorBoundary>
          )}
          {hasModel === false && <FallbackAirplane />}
        </Spinner>
      </Float>

      {/* Fareyle sürükleyerek çevirme (yakınlaştırma kapalı) */}
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
