"use client";

import dynamic from "next/dynamic";
import styles from "./showroom-viewer.module.css";

type ShowroomViewerLoaderProps = {
  modelUrl: string;
  productName: string;
  fallbackImage: string;
  fallbackAlt: string;
};

const ShowroomViewer = dynamic(
  () => import("./showroom-viewer").then((mod) => mod.ShowroomViewer),
  {
    ssr: false,
    loading: () => (
      <div className={styles.viewerShell}>
        <div className={styles.canvasFrame}>
          <div className={styles.loadingOverlay} aria-live="polite">
            <span className={styles.loadingText}>
              Initializing 3D showroom…
            </span>
          </div>
        </div>
      </div>
    ),
  },
);

export function ShowroomViewerLoader(props: ShowroomViewerLoaderProps) {
  return <ShowroomViewer {...props} />;
}
