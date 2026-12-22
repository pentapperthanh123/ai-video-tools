import type { PackManifest } from "@core/engine/PackRegistry";

/** comic-explainer: neo-brutalist / editorial comic explainer kit. Depends on core only. */
export const COMIC_EXPLAINER: PackManifest = {
  id: "comic-explainer",
  version: "1.0.0",
  status: "active",
  description: "Paper-comic explainer kit: cards, stamps, citations, spans, grounded actors, sky band, timeline.",
  dependencies: { roughjs: "4.6.6", "perfect-freehand": "1.2.3" },
  components: [
    { name: "ComicCard", layer: "ui_card", description: "Card with deterministic Rough.js border (fixed seed) or plain theme border." },
    { name: "DistressedStamp", layer: "ui_pill", description: "Hand-inked stamp (perfect-freehand), slams in on a VO beat." },
    { name: "CitationBadge", layer: "ui_card", description: "Avatar + name + role + quote from an EntityRecord passed by the project." },
    { name: "SpanConnector", layer: "span_connector", description: "Edge-to-edge span (truss/arch/beam) with span_support QA attributes." },
    { name: "GroundedActor", layer: "actor", description: "Anchors any artwork's feet on a surface line (gravity_surface QA)." },
    { name: "SkyBand", layer: "sky_bg", description: "Sky gradient, clouds above the horizon band, horizon slot + landmark metadata." },
    { name: "TimelineStrip", layer: "timeline", description: "Evenly spaced VO-timed ticks on a rail." },
    { name: "PaperTexture", layer: "texture", description: "Seeded grain + halftone overlay (theme textures)." },
    { name: "RoleAvatar", layer: "ui_card", description: "Neutral 2D role icons (no likeness of real people)." },
  ],
};
