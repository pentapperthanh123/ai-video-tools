import type { PackManifest } from "@core/engine/PackRegistry";

/**
 * STUB pack: contract only (no runtime components, no heavy dependencies installed).
 * Implement components in packs/code-walkthrough/ when a project needs them, then flip status to "active"
 * and pin any new dependency EXACTLY in video/package.json.
 */
export const CODE_WALKTHROUGH: PackManifest = {
  id: "code-walkthrough",
  version: "0.0.0",
  status: "stub",
  description: "Giải thích code: khối code highlight, con trỏ dòng, diff.",
  components: [
    { name: "CodeBlock", layer: "ui_card", description: "Khối code có highlight" },
    { name: "LineFocus", layer: "ui_pill", description: "Làm nổi dòng" },
    { name: "DiffView", layer: "ui_card", description: "So sánh trước/sau" },
  ],
};
