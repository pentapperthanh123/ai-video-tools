import { useEffect, useState } from "react";
import { staticFile, useDelayRender } from "remotion";
import type { AssetRef } from "../contracts/extensions";
import type { ExtensionRegistry } from "./registry";

/**
 * Asset URIs in jobs:
 *   "public:<path>" or a bare relative path → staticFile(<path>) of the project public dir the bundle was made
 *   with (studio-env.mjs passes --public-dir per project);  http(s)://… → unchanged;
 *   "store:<store-id>/<key>" → AssetStore registered in the ExtensionRegistry (scheme = store-id).
 */
export const resolveAssetUri = (uri: string, registry?: ExtensionRegistry, ref?: AssetRef): string => {
  if (/^https?:\/\//i.test(uri) || uri.startsWith("data:")) return uri;
  if (uri.startsWith("public:")) return staticFile(uri.slice("public:".length).replace(/^\/+/, ""));
  if (uri.startsWith("store:")) {
    const [storeId] = uri.slice("store:".length).split("/", 1);
    const store = registry?.list("assetStores").find((s) => s.scheme === storeId);
    if (!store) throw new Error(`assets: chưa đăng ký AssetStore cho "${storeId}" (uri ${uri})`);
    return store.resolve(ref ?? { id: uri, uri });
  }
  return staticFile(uri.replace(/^\/+/, ""));
};

/** CSS object-position keeping the focal point (ratios of the asset) inside the crop. */
export const focalObjectPosition = (focal?: { readonly x: number; readonly y: number }): string =>
  focal ? `${(focal.x * 100).toFixed(2)}% ${(focal.y * 100).toFixed(2)}%` : "50% 50%";

/** Blocks the render until the image has decoded (useDelayRender: Remotion ≥ 4.0.3xx API). */
export const usePreloadedImage = (src: string | null): boolean => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => (src ? delayRender(`image ${src}`) : null));
  useEffect(() => {
    if (!src || handle === null) return;
    const img = new Image();
    img.onload = () => {
      setReady(true);
      continueRender(handle);
    };
    img.onerror = () => cancelRender(new Error(`assets: không tải được ${src}`));
    img.src = src;
  }, [src, handle, continueRender, cancelRender]);
  return ready || !src;
};
