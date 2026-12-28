import React from "react";
import { createStudioRoot } from "@core/engine/StudioRoot";
import { createUniversalRoot } from "@core/engine/universal";
import { createHostRegistry } from "./extensions";
import { PackDemosRoot } from "./pack-demos";
import { PACK_REGISTRY } from "./packs.generated";
import { PROJECT_PACKS, PROJECTS } from "./projects.generated";

// Fail fast (at bundle load) if a project declares a pack that is missing or still a stub.
for (const ids of Object.values(PROJECT_PACKS)) {
  PACK_REGISTRY.require(ids);
}

const ProjectsRoot = createStudioRoot(PROJECTS);
const UniversalRoot = createUniversalRoot(createHostRegistry());

/** Engine host root: every registered project (projects/<slug>/src) is a top-level Studio folder, plus core/studio-render. */
export const RemotionRoot: React.FC = () => (
  <>
    <ProjectsRoot />
    <UniversalRoot />
    <PackDemosRoot />
  </>
);
