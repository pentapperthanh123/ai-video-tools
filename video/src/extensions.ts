import { createCoreRegistry, themeToSpec } from "@core/engine/universal";
import type { ExtensionRegistry } from "@core/engine/registry";
import type { PackManifest } from "@core/engine/PackRegistry";
import { THEMES } from "@themes/index";
import { PACK_REGISTRY } from "./packs.generated";

/**
 * Registry of this host: core built-ins + studio themes + what active packs add (layer renderers, capabilities).
 * Used by the renderer (Root.tsx) AND by scripts/validate_job.mjs, so both accept exactly the same jobs.
 */
export const createHostRegistry = (packs: readonly PackManifest[] = PACK_REGISTRY.list()): ExtensionRegistry => {
  const active = packs.filter((p) => p.status === "active");
  const registry = createCoreRegistry().provide(...active.flatMap((p) => p.capabilities ?? []));
  for (const t of Object.values(THEMES)) registry.register("themes", { id: t.id, tokens: themeToSpec(t) });
  for (const pack of active) for (const layer of pack.layers ?? []) registry.register("layers", layer);
  return registry;
};

/** Packs whose layer kinds a job uses; render.lock.json records them. */
export const packsUsed = (kinds: Iterable<string>, packs: readonly PackManifest[] = PACK_REGISTRY.list()): Array<{ id: string; version: string }> => {
  const used = new Set(kinds);
  return packs.filter((p) => p.layers?.some((l) => used.has(l.layerKind))).map(({ id, version }) => ({ id, version }));
};
