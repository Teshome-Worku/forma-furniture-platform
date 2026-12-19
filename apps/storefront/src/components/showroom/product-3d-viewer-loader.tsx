"use client";

import dynamic from "next/dynamic";
import type { Product3DViewerProps } from "./product-3d-viewer";
import styles from "./product-3d-viewer.module.css";

const Product3DViewer = dynamic(
  () => import("./product-3d-viewer").then((mod) => mod.Product3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className={styles.viewerShell}>
        <div className={styles.canvasFrame}>
          <div className={styles.loadingOverlay} aria-live="polite">
            <span className={styles.loadingText}>
              Initializing 3D viewer…
            </span>
          </div>
        </div>
      </div>
    ),
  },
);

export function Product3DViewerLoader(props: Product3DViewerProps) {
  return <Product3DViewer {...props} />;
}
