import type React from "react";
import type { LayerRenderer } from "./registry";

/**
 * Pack registry. A pack (packs/<name>) exports a PackManifest; the engine host registers the packs a
 * project lists in project.config.json. Core knows only this contract, never a concrete pack.
 */
export type PackComponentSpec = {
  readonly name: string;
  readonly layer: string; // LayerType used for data-layer-type
  readonly description: string;
};

export type PackManifest = {
  readonly id: string;
  readonly version: string;
  readonly status: "active" | "stub";
  readonly description: string;
  readonly components: readonly PackComponentSpec[];
  /** Runtime components (active packs only). Stub packs ship a contract and README only. */
  readonly exports?: Record<string, React.ComponentType<never>>;
  /** npm dependencies the pack needs (must be pinned exactly in video/package.json when active). */
  readonly dependencies?: Record<string, string>;
  /** Capabilities the pack provides (e.g. "three_d", "external_media"); see core/contracts/extensions.ts. */
  readonly capabilities?: readonly string[];
  /** LayerEnvelope kinds this pack renders (registered in ExtensionRegistry "layers"). */
  readonly layerKinds?: readonly string[];
  /** Renderers of those kinds; the engine host registers them for studio-render (video/src/extensions.ts). */
  readonly layers?: readonly LayerRenderer[];
};

export class PackRegistry {
  private readonly packs = new Map<string, PackManifest>();

  register(pack: PackManifest): this {
    if (this.packs.has(pack.id)) throw new Error(`PackRegistry: duplicate pack "${pack.id}"`);
    this.packs.set(pack.id, pack);
    return this;
  }

  get(id: string): PackManifest {
    const p = this.packs.get(id);
    if (!p) throw new Error(`PackRegistry: unknown pack "${id}" (registered: ${[...this.packs.keys()].join(", ")})`);
    return p;
  }

  /** Validates that every pack a project needs is registered and active. */
  require(ids: readonly string[]): PackManifest[] {
    return ids.map((id) => {
      const p = this.get(id);
      if (p.status !== "active") throw new Error(`PackRegistry: pack "${id}" is a stub (contract only) — not renderable yet`);
      return p;
    });
  }

  list(): PackManifest[] {
    return [...this.packs.values()];
  }

  /** Union of capabilities declared by the given packs (all registered packs when omitted). */
  capabilities(ids?: readonly string[]): string[] {
    const packs = ids ? ids.map((id) => this.get(id)) : this.list();
    return [...new Set(packs.flatMap((p) => p.capabilities ?? []))].sort();
  }
}
