import React from "react";
import { Img, interpolate, spring, useCurrentFrame } from "remotion";
import { z } from "zod";
import type { LayerEnvelope } from "../../contracts/extensions";
import { AutoFitText } from "../../layout/AutoFitText";
import { qaMarkerAttrs } from "../../layout/QaMarker";
import { focalObjectPosition, usePreloadedImage } from "../assets";
import type { ExtensionRegistry, LayerComponentProps, LayerRenderContext, LayerRenderer } from "../registry";

/** Palette key ("ink", "accent") → CSS colour; anything else is passed through as a raw colour. */
export const themeColor = (ctx: LayerRenderContext, c: string | undefined, fallback: string): string => {
  const key = c ?? fallback;
  return ctx.theme.palette[key] ?? key;
};

const qaOf = (layer: LayerEnvelope) => qaMarkerAttrs({ id: layer.id, layerType: layer.kind, parentId: layer.parentId, anchorMode: layer.anchorMode });
const shadowCss = ({ shadow: s }: LayerRenderContext["theme"]): string | undefined => (s.mode === "none" ? undefined : `${s.offsetX}px ${s.offsetY}px ${s.mode === "hard" ? 0 : s.blur}px ${s.color}`);

/**
 * Entry: spring from the theme's motionPreset. Frames are local to the layer's Sequence. Layers present at the cut
 * only settle into place: fading them would leave a blank frame at every cut and a blank first frame (thumbnail).
 */
const useEnter = (ctx: LayerRenderContext, layer: LayerEnvelope): React.CSSProperties => {
  const frame = useCurrentFrame();
  const { enterDamping: damping, enterStiffness: stiffness } = ctx.theme.motionPreset;
  const p = spring({ frame, fps: ctx.fps, config: { damping, stiffness } });
  const opacity = layer.startMs > 0 ? interpolate(frame, [0, Math.max(1, ctx.fps * 0.15)], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return { opacity, transform: `translateY(${(1 - p) * ctx.height * 0.02}px)` };
};

const TextPayload = z.object({
  text: z.string(),
  role: z.enum(["title", "body", "label"]).default("body"),
  color: z.string().optional(),
  background: z.string().optional(),
  align: z.enum(["left", "center", "right"]).default("center"),
  valign: z.enum(["top", "center", "bottom"]).default("center"),
  /** share of the frame's short side: caps the auto-fit so one word does not fill the screen */
  maxSizeRatio: z.number().positive().max(1).default(0.12),
  maxLines: z.number().int().positive().optional(),
  uppercase: z.boolean().default(false),
  bordered: z.boolean().default(false),
});
const TextLayer: React.FC<LayerComponentProps<z.infer<typeof TextPayload>>> = ({ payload: p, layer, ctx }) => {
  const enter = useEnter(ctx, layer);
  const t = ctx.theme;
  const display = p.role === "title";
  const weights = display ? t.typography.displayWeights : t.typography.bodyWeights;
  const short = Math.min(ctx.width, ctx.height);
  return (
    <AutoFitText
      text={p.text}
      width={ctx.box.width}
      height={ctx.box.height}
      fontFamily={display ? ctx.fonts.display : ctx.fonts.body}
      fontWeight={weights[weights.length - 1]}
      color={themeColor(ctx, p.color, "ink")}
      align={p.align}
      valign={p.valign}
      maxPx={p.maxSizeRatio * short}
      maxLines={p.maxLines}
      uppercase={p.uppercase}
      borderPx={p.bordered ? t.stroke.main : 0}
      borderColor={t.palette.ink}
      paddingPx={p.bordered || p.background ? short * 0.02 : 0}
      background={p.background ? themeColor(ctx, p.background, "canvas") : undefined}
      radius={p.bordered || p.background ? t.radius.card : undefined}
      qa={qaOf(layer)}
      style={{ left: ctx.box.left, top: ctx.box.top, boxShadow: p.bordered ? shadowCss(t) : undefined, ...enter }}
    />
  );
};

const ShapePayload = z.object({ shape: z.enum(["rect", "circle"]).default("rect"), fill: z.string().optional(), stroke: z.boolean().default(false), radius: z.number().nonnegative().optional(), shadow: z.boolean().default(false) });
const ShapeLayer: React.FC<LayerComponentProps<z.infer<typeof ShapePayload>>> = ({ payload: p, layer, ctx }) => {
  const enter = useEnter(ctx, layer);
  const t = ctx.theme;
  const { box } = ctx;
  const d = Math.min(box.width, box.height); // a circle stays round when another orientation reshapes its box
  const place = p.shape === "circle" ? { left: box.left + (box.width - d) / 2, top: box.top + (box.height - d) / 2, width: d, height: d } : box;
  return (
    <div
      {...qaOf(layer)}
      style={{
        position: "absolute",
        ...place,
        boxSizing: "border-box",
        background: themeColor(ctx, p.fill, "accent"),
        border: p.stroke ? `${t.stroke.main}px solid ${t.palette.ink}` : undefined,
        borderRadius: p.shape === "circle" ? "50%" : (p.radius ?? t.radius.card),
        boxShadow: p.shadow ? shadowCss(t) : undefined,
        ...enter,
      }}
    />
  );
};

const ImagePayload = z.object({ assetId: z.string().min(1), fit: z.enum(["cover", "contain"]).default("cover"), focalPoint: z.object({ x: z.number(), y: z.number() }).optional(), radius: z.number().nonnegative().optional() });
const ImageLayer: React.FC<LayerComponentProps<z.infer<typeof ImagePayload>>> = ({ payload: p, layer, ctx }) => {
  const src = ctx.resolveAsset(p.assetId);
  const ready = usePreloadedImage(src);
  const focal = p.focalPoint ?? ctx.assets.get(p.assetId)?.focalPoint;
  return (
    <div {...qaOf(layer)} style={{ position: "absolute", ...ctx.box, overflow: "hidden", borderRadius: p.radius ?? 0 }}>
      {ready ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: p.fit, objectPosition: focalObjectPosition(focal) }} /> : null}
    </div>
  );
};

/** Unknown kind: visible, impossible to miss, never silent. strict jobs fail before rendering instead. */
export const UnknownLayer: React.FC<{ readonly layer: LayerEnvelope; readonly ctx: LayerRenderContext; readonly error: string }> = ({ layer, ctx, error }) => {
  const size = Math.min(ctx.width, ctx.height) * 0.028;
  return (
    <div
      {...qaOf(layer)}
      data-layer-error={error}
      style={{ position: "absolute", ...ctx.box, boxSizing: "border-box", border: `${Math.max(2, size * 0.15)}px dashed #D00000`, background: "repeating-linear-gradient(45deg, #FFE3E3 0 16px, #FFFFFF 16px 32px)", color: "#8A0000", fontFamily: "monospace", fontSize: size, padding: size * 0.5, overflow: "hidden" }}
    >
      LAYER LỖI: {layer.id} — {error}
    </div>
  );
};

const entry = <P,>(e: LayerRenderer<P>): LayerRenderer => e as unknown as LayerRenderer;

/** Kinds every job can use without a pack. Packs add theirs with registry.register("layers", …). */
export const registerBuiltinLayers = (registry: ExtensionRegistry): ExtensionRegistry =>
  registry
    .register("layers", entry({ id: "core.text", layerKind: "text", payloadSchema: TextPayload as unknown as z.ZodType<z.infer<typeof TextPayload>>, component: TextLayer }))
    .register("layers", entry({ id: "core.shape", layerKind: "shape", payloadSchema: ShapePayload as unknown as z.ZodType<z.infer<typeof ShapePayload>>, component: ShapeLayer }))
    .register("layers", entry({ id: "core.image", layerKind: "image", payloadSchema: ImagePayload as unknown as z.ZodType<z.infer<typeof ImagePayload>>, component: ImageLayer }));
