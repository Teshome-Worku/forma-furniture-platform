"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import styles from "./showroom-viewer.module.css";

const DEFAULT_CAMERA_POSITION: [number, number, number] = [1.28, 0.78, 1.48];
const DEFAULT_TARGET: [number, number, number] = [0, 0.34, 0];
const MIN_DISTANCE = 1.05;
const MAX_DISTANCE = 2.8;

type FurnitureViewerCanvasProps = {
  modelUrl: string;
  productName: string;
  fallbackImage: string;
  fallbackAlt: string;
};

type ViewerErrorBoundaryProps = {
  children: ReactNode;
  onError: () => void;
};

type ViewerErrorBoundaryState = {
  hasError: boolean;
};

class ViewerErrorBoundary extends Component<
  ViewerErrorBoundaryProps,
  ViewerErrorBoundaryState
> {
  state: ViewerErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function ChairModel({
  url,
  onReady,
}: {
  url: string;
  onReady: () => void;
}) {
  const gltf = useGLTF(url);

  useEffect(() => {
    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    onReady();
  }, [gltf, onReady]);

  return <primitive object={gltf.scene} position={[0, 0, 0]} />;
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    const gl1 =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    return Boolean(gl2 || gl1);
  } catch {
    return false;
  }
}

export function ShowroomViewer({
  modelUrl,
  productName,
  fallbackImage,
  fallbackAlt,
}: FurnitureViewerCanvasProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [webglStatus, setWebglStatus] = useState<
    "checking" | "supported" | "unsupported"
  >("checking");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const supported = detectWebGLSupport();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only WebGL capability check
    setWebglStatus(supported ? "supported" : "unsupported");
  }, []);

  const handleReady = useCallback(() => {
    setModelLoaded(true);
  }, []);

  const handleError = useCallback(() => {
    setLoadFailed(true);
  }, []);

  const handleResetView = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(...DEFAULT_CAMERA_POSITION);
    controls.target.set(...DEFAULT_TARGET);
    controls.update();
  }, []);

  const handleZoom = useCallback((factor: number) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const offset = new THREE.Vector3().subVectors(
      camera.position,
      controls.target,
    );
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );

    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, []);

  if (webglStatus === "unsupported" || loadFailed) {
    return (
      <div
        className={styles.fallbackContainer}
        role="region"
        aria-label={`${productName} studio fallback`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          className={styles.fallbackImage}
        />
        <div className={styles.fallbackOverlay}>
          <p className={styles.fallbackTitle}>
            {loadFailed
              ? "3D model could not be loaded"
              : "WebGL is unavailable on this browser"}
          </p>
          <p className={styles.fallbackMessage}>
            {loadFailed
              ? "Showing static studio photography instead. You can retry loading the interactive model."
              : "Hardware-accelerated WebGL is required for interactive 3D inspection. Showing studio photography instead."}
          </p>
          {loadFailed ? (
            <button
              type="button"
              className={styles.controlButton}
              onClick={() => {
                setLoadFailed(false);
                setModelLoaded(false);
              }}
            >
              Retry 3D view
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      className={styles.viewerShell}
      role="region"
      aria-label={`Interactive 3D viewer for ${productName}`}
    >
      <div className={styles.canvasFrame}>
        {webglStatus === "supported" ? (
          <ViewerErrorBoundary onError={handleError}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{
                position: DEFAULT_CAMERA_POSITION,
                fov: 34,
                near: 0.1,
                far: 30,
              }}
              gl={{
                antialias: true,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
              }}
            >
              <color attach="background" args={["#ECE7DF"]} />
              <ambientLight intensity={0.45} />
              <directionalLight
                position={[3.5, 5, 3]}
                intensity={1.35}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
                shadow-bias={-0.0004}
              />
              <directionalLight position={[-3, 2.5, -2]} intensity={0.45} />

              <Environment resolution={256}>
                <Lightformer
                  form="rect"
                  intensity={2}
                  position={[0, 4, 2]}
                  scale={[6, 4, 1]}
                  rotation={[Math.PI / 2, 0, 0]}
                  color="#FFFDF8"
                />
                <Lightformer
                  form="rect"
                  intensity={1.2}
                  position={[-4, 2, 0]}
                  scale={[4, 3, 1]}
                  rotation={[0, Math.PI / 2, 0]}
                  color="#F5EFE6"
                />
                <Lightformer
                  form="rect"
                  intensity={0.9}
                  position={[4, 1.5, -2]}
                  scale={[4, 3, 1]}
                  rotation={[0, -Math.PI / 2, 0]}
                  color="#EAE2D6"
                />
              </Environment>

              <Suspense fallback={null}>
                <ChairModel url={modelUrl} onReady={handleReady} />
              </Suspense>

              <ContactShadows
                position={[0, 0.001, 0]}
                opacity={0.34}
                scale={2.4}
                blur={2.2}
                far={1.2}
                color="#292723"
              />

              <OrbitControls
                ref={controlsRef}
                makeDefault
                target={DEFAULT_TARGET}
                enablePan={false}
                enableDamping
                dampingFactor={0.07}
                minDistance={MIN_DISTANCE}
                maxDistance={MAX_DISTANCE}
                minPolarAngle={0.22}
                maxPolarAngle={Math.PI / 2 - 0.04}
              />
            </Canvas>
          </ViewerErrorBoundary>
        ) : null}

        {!modelLoaded ? (
          <div className={styles.loadingOverlay} aria-live="polite">
            <span className={styles.loadingText}>
              Loading 3D studio model…
            </span>
          </div>
        ) : null}
      </div>

      <div className={styles.toolbar}>
        <p className={styles.instructions}>
          Drag to rotate · Scroll or pinch to zoom
        </p>

        <div className={styles.controls} role="group" aria-label="3D camera controls">
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => handleZoom(0.84)}
            disabled={!modelLoaded}
            aria-label="Zoom in"
          >
            Zoom in
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={() => handleZoom(1.18)}
            disabled={!modelLoaded}
            aria-label="Zoom out"
          >
            Zoom out
          </button>
          <button
            type="button"
            className={styles.resetButton}
            onClick={handleResetView}
            disabled={!modelLoaded}
          >
            Reset view
          </button>
        </div>
      </div>
    </div>
  );
}
