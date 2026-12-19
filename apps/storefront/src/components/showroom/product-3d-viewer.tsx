"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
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
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Product3DConfig, Vector3Tuple } from "@/types/catalog";
import styles from "./product-3d-viewer.module.css";

export type Product3DViewerProps = {
  config: Product3DConfig;
  productName: string;
  fallbackImage: string;
  fallbackAlt: string;
  aspectVariant?: "showroom" | "gallery";
};

type ViewerErrorBoundaryProps = {
  resetKey: string;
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

  componentDidUpdate(prevProps: ViewerErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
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

function LoadedProductModel({
  modelUrl,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  onReady,
}: {
  modelUrl: string;
  scale?: number | Vector3Tuple;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  onReady: () => void;
}) {
  const gltf = useGLTF(modelUrl);

  // Clone the cached scene so navigating between /3d-experience and /shop/[slug] never reparents the shared instance.
  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    onReady();
  }, [clonedScene, onReady]);

  return (
    <primitive
      object={clonedScene}
      scale={scale}
      position={position}
      rotation={rotation}
    />
  );
}

function LoadingOverlay() {
  const { progress } = useProgress();
  const rounded = Math.round(progress);

  return (
    <div className={styles.loadingOverlay} aria-live="polite">
      <span className={styles.loadingText}>
        {rounded > 0 && rounded < 100
          ? `Loading 3D studio model… ${rounded}%`
          : "Loading 3D studio model…"}
      </span>
    </div>
  );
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

export function Product3DViewer({
  config,
  productName,
  fallbackImage,
  fallbackAlt,
  aspectVariant = "showroom",
}: Product3DViewerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [webglStatus, setWebglStatus] = useState<
    "checking" | "supported" | "unsupported"
  >("checking");
  const [loadedModelUrl, setLoadedModelUrl] = useState<string | null>(null);
  const [failedModelUrl, setFailedModelUrl] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const cameraPosition = config.camera.position;
  const cameraTarget = config.camera.target;
  const cameraFov = config.camera.fov ?? 34;
  const minDistance = config.camera.minDistance ?? 1.05;
  const maxDistance = config.camera.maxDistance ?? 2.8;

  const modelLoaded = loadedModelUrl === config.modelUrl;
  const loadFailed = failedModelUrl === config.modelUrl;

  useEffect(() => {
    const supported = detectWebGLSupport();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only WebGL capability check
    setWebglStatus(supported ? "supported" : "unsupported");
  }, []);

  const handleReady = useCallback(() => {
    setLoadedModelUrl(config.modelUrl);
  }, [config.modelUrl]);

  const handleError = useCallback(() => {
    setFailedModelUrl(config.modelUrl);
  }, [config.modelUrl]);

  const handleResetView = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(...cameraPosition);
    controls.target.set(...cameraTarget);
    controls.update();
  }, [cameraPosition, cameraTarget]);

  const handleZoom = useCallback(
    (factor: number) => {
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
        minDistance,
        maxDistance,
      );

      offset.setLength(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    [minDistance, maxDistance],
  );

  const frameClassName =
    aspectVariant === "gallery"
      ? `${styles.canvasFrame} ${styles.galleryFrame}`
      : styles.canvasFrame;

  const fallbackClassName =
    aspectVariant === "gallery"
      ? `${styles.fallbackContainer} ${styles.galleryFrame}`
      : styles.fallbackContainer;

  if (webglStatus === "unsupported" || loadFailed) {
    return (
      <div
        className={fallbackClassName}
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
                setFailedModelUrl(null);
                setLoadedModelUrl(null);
                setRetryToken((prev) => prev + 1);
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
      <div className={frameClassName}>
        {webglStatus === "supported" ? (
          <ViewerErrorBoundary
            resetKey={`${config.modelUrl}-${retryToken}`}
            onError={handleError}
          >
            <Canvas
              key={`${config.modelUrl}-${retryToken}`}
              shadows
              dpr={[1, 2]}
              camera={{
                position: cameraPosition,
                fov: cameraFov,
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
                <LoadedProductModel
                  modelUrl={config.modelUrl}
                  scale={config.scale}
                  position={config.position}
                  rotation={config.rotation}
                  onReady={handleReady}
                />
              </Suspense>

              <ContactShadows
                position={[0, 0.001, 0]}
                opacity={0.34}
                scale={2.6}
                blur={2.2}
                far={1.2}
                color="#292723"
              />

              <OrbitControls
                ref={controlsRef}
                makeDefault
                target={cameraTarget}
                enablePan={false}
                enableDamping
                dampingFactor={0.07}
                minDistance={minDistance}
                maxDistance={maxDistance}
                minPolarAngle={0.22}
                maxPolarAngle={Math.PI / 2 - 0.04}
              />
            </Canvas>
          </ViewerErrorBoundary>
        ) : null}

        {!modelLoaded ? <LoadingOverlay /> : null}
      </div>

      <div className={styles.toolbar}>
        <p className={styles.instructions}>
          Drag to rotate · Scroll or pinch to zoom
        </p>

        <div
          className={styles.controls}
          role="group"
          aria-label="3D camera controls"
        >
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
