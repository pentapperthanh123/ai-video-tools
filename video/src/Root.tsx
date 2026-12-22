import { createStudioRoot } from "@core/engine/StudioRoot";
import { PACK_REGISTRY } from "./packs.generated";
import { PROJECT_PACKS, PROJECTS } from "./projects.generated";

// Fail fast (at bundle load) if a project declares a pack that is missing or still a stub.
for (const ids of Object.values(PROJECT_PACKS)) {
  PACK_REGISTRY.require(ids);
}

/** Engine host root: every registered project (projects/<slug>/src) becomes a top-level Studio folder. */
export const RemotionRoot = createStudioRoot(PROJECTS);
