import type { PackManifest } from "@core/engine/PackRegistry";

/** code-walkthrough: syntax-highlighted code blocks, line focus pills, and diff views. Depends on core only. */
export const CODE_WALKTHROUGH: PackManifest = {
  id: "code-walkthrough",
  version: "1.0.0",
  status: "active",
  description: "Giải thích code: khối code highlight, con trỏ dòng, diff.",
  components: [
    { name: "CodeBlock", layer: "ui_card", description: "Khối code có highlight" },
    { name: "LineFocus", layer: "ui_pill", description: "Làm nổi dòng" },
    { name: "DiffView", layer: "ui_card", description: "So sánh trước/sau" },
  ],
};
