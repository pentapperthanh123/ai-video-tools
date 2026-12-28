import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Object3D } from "three";

export interface ModelLoaderProps {
  /** Đường dẫn glTF/GLB (tương đối trong public/ hoặc URL tuyệt đối). */
  src: string;
  /** Nếu true (mặc định), bọc đường dẫn tương đối bằng `staticFile()`. */
  useStaticFile?: boolean;
  /** Tỉ lệ phóng to/thu nhỏ. */
  scale?: number | [number, number, number];
  /** Vị trí [x, y, z]. */
  position?: [number, number, number];
  /** Góc xoay [rx, ry, rz] (radian). */
  rotation?: [number, number, number];
  /** Bật đổ bóng cho các mesh con. */
  castShadow?: boolean;
  /** Bật nhận bóng cho các mesh con. */
  receiveShadow?: boolean;
}

/**
 * ModelLoader: Nạp model glTF/GLB tĩnh bằng Three.js `GLTFLoader`.
 * Dùng `delayRender`/`continueRender` để Remotion chờ model tải xong trước khi chụp frame.
 */
export const ModelLoader: React.FC<ModelLoaderProps> = ({
  src,
  useStaticFile = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
}) => {
  const [scene, setScene] = useState<Object3D | null>(null);

  useEffect(() => {
    const url =
      !useStaticFile || /^https?:\/\//i.test(src) || src.startsWith("data:")
        ? src
        : staticFile(src);

    const handle = delayRender(`Loading 3D model: ${url}`);
    const loader = new GLTFLoader();
    let cancelled = false;

    loader.load(
      url,
      (gltf) => {
        if (cancelled) {
          continueRender(handle);
          return;
        }
        gltf.scene.traverse((obj) => {
          if ("isMesh" in obj && obj.isMesh) {
            obj.castShadow = castShadow;
            obj.receiveShadow = receiveShadow;
          }
        });
        setScene(gltf.scene);
        continueRender(handle);
      },
      undefined,
      (err) => {
        console.error(`[three-showcase] Failed to load model ${url}:`, err);
        continueRender(handle);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [src, useStaticFile, castShadow, receiveShadow]);

  if (!scene) return null;

  return <primitive object={scene} scale={scale} position={position} rotation={rotation} />;
};
