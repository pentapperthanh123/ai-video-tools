import React from "react";
import { Composition, Folder } from "remotion";
import { PackDemoAudioVisualizer } from "./AudioVisualizerDemo";
import { PackDemoCartoon3DStory } from "./Cartoon3DStoryDemo";
import { PackDemoCodeWalkthrough } from "./CodeWalkthroughDemo";
import { PackDemoComicExplainer } from "./ComicExplainerDemo";
import { PackDemoDataCharts } from "./DataChartsDemo";
import { PackDemoKineticCaptions } from "./KineticCaptionsDemo";
import { PackDemoMapStory } from "./MapStoryDemo";
import { PackDemoThreeShowcase } from "./ThreeShowcaseDemo";
import { PackDemoTransitionsKit } from "./TransitionsKitDemo";

const DEMO_W = 1080;
const DEMO_H = 1920;
const DEMO_FPS = 30;
const DEMO_FRAMES = 180; // 6 seconds

export const PACK_DEMO_IDS = [
  { id: "PackDemo-audio-visualizer", packId: "audio-visualizer" },
  { id: "PackDemo-cartoon-3d-story", packId: "cartoon-3d-story" },
  { id: "PackDemo-code-walkthrough", packId: "code-walkthrough" },
  { id: "PackDemo-comic-explainer", packId: "comic-explainer" },
  { id: "PackDemo-data-charts", packId: "data-charts" },
  { id: "PackDemo-kinetic-captions", packId: "kinetic-captions" },
  { id: "PackDemo-map-story", packId: "map-story" },
  { id: "PackDemo-three-showcase", packId: "three-showcase" },
  { id: "PackDemo-transitions-kit", packId: "transitions-kit" },
] as const;

export const PackDemosRoot: React.FC = () => (
  <Folder name="PackDemos">
    <Composition id="PackDemo-audio-visualizer" component={PackDemoAudioVisualizer} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-cartoon-3d-story" component={PackDemoCartoon3DStory} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-code-walkthrough" component={PackDemoCodeWalkthrough} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-comic-explainer" component={PackDemoComicExplainer} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-data-charts" component={PackDemoDataCharts} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-kinetic-captions" component={PackDemoKineticCaptions} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-map-story" component={PackDemoMapStory} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-three-showcase" component={PackDemoThreeShowcase} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
    <Composition id="PackDemo-transitions-kit" component={PackDemoTransitionsKit} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={DEMO_W} height={DEMO_H} />
  </Folder>
);
