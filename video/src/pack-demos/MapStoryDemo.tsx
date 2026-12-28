import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { RevealProvider } from "@core/layout/Reveal";
import { MapFrame, PinMarker, RouteLine, mixView, type LonLat, type MapView } from "@packs/map-story";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const T = NEO_BRUTALIST_PAPER;

// Simplified coastline polygon (illustrative vector geometry for pack demo only)
const LAND_SHAPE: LonLat[] = [
  [104.2, 17.8],
  [106.2, 17.6],
  [107.6, 16.5],
  [108.4, 15.8],
  [109.1, 14.6],
  [109.2, 13.0],
  [107.0, 12.2],
  [104.5, 13.2],
  [103.8, 15.5],
];

const RIVER_PATH: LonLat[] = [
  [106.5, 16.0],
  [107.0, 16.25],
  [107.55, 16.46],
  [107.82, 16.55],
];

const ROUTE_PATH: LonLat[] = [
  [106.55, 17.05],
  [107.1, 16.8],
  [107.58, 16.46],
  [108.2, 16.05],
];

const VIEW_START: MapView = { center: [107.38, 16.45], spanLat: 6.2 };
const VIEW_END: MapView = { center: [107.42, 16.5], spanLat: 4.5 };

export const PackDemoMapStory: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const view = mixView(VIEW_START, VIEW_END, k);

  return (
    <RevealProvider offsetSec={0}>
      <DemoCanvas background={T.palette.waterLight ?? "#8FB3BC"}>
        <MapFrame
          id="demo-map"
          theme={T}
          view={view}
          land={[LAND_SHAPE]}
          rivers={[RIVER_PATH]}
        >
          <RouteLine
            id="demo-route"
            points={ROUTE_PATH}
            at={0.8}
            dur={2.8}
            color={T.palette.secondary}
          />
          <PinMarker
            id="pin-a"
            place={[106.55, 17.05]}
            label="Điểm A"
            sub="Khởi hành"
            at={0.5}
            color={T.palette.primary}
            side="right"
            sizeRatio={0.042}
          />
          <PinMarker
            id="pin-b"
            place={[107.58, 16.46]}
            label="Điểm B"
            sub="Trung tâm"
            at={2.1}
            color={T.palette.accent}
            side="left"
            sizeRatio={0.046}
          />
          <PinMarker
            id="pin-c"
            place={[108.2, 16.05]}
            label="Điểm C"
            sub="Đích đến"
            at={3.5}
            color={T.palette.secondary}
            side="below"
            sizeRatio={0.042}
          />
        </MapFrame>

        <DemoHeader
          packId="map-story"
          subtitle="Bản đồ vector · phóng to mượt · vẽ đường đi · ghim địa điểm"
          accent={T.palette.accent}
        />
        <DemoFooter components={["MapFrame", "RouteLine", "PinMarker"]} />
      </DemoCanvas>
    </RevealProvider>
  );
};
