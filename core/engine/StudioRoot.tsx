import React from "react";
import { Composition, Folder, Still } from "remotion";
import { buildDefaultSubtitleSettings, StudioCompositionSchema } from "../captions/schema";
import { episodeDuration, makeStudioComposition } from "./StudioComposition";
import type { StudioProject } from "./types";

const folderName = (s: string) => s.replace(/[^a-zA-Z0-9-]/g, "-").replace(/^-+|-+$/g, "") || "project";

/**
 * Builds the Remotion root from a list of projects (passed in by the engine host — core never imports
 * a project). Per project: one folder per episode with its stills, extra folders, and a Video folder
 * with one composition per episode that has a timeline.
 */
export const createStudioRoot = (projects: readonly StudioProject[]): React.FC => {
  const comps = new Map(projects.map((p) => [p.id, makeStudioComposition(p)]));
  const Root: React.FC = () => (
    <>
      {projects.map((p) => {
        const Video = comps.get(p.id)!;
        const videos = p.episodes.filter((e) => e.videoId && (e.timeline?.length ?? 0) > 0);
        const defaultSubtitle = buildDefaultSubtitleSettings(p.caption);
        return (
          <Folder key={p.id} name={folderName(p.id)}>
            {p.episodes
              .filter((ep) => ep.stills.length > 0)
              .map((ep) => (
                <Folder key={ep.ep} name={folderName(ep.name)}>
                  {ep.stills.map((st) => (
                    <Still key={st.id} id={st.id} component={st.component} width={p.width} height={p.height} defaultProps={{ project: p.id }} />
                  ))}
                </Folder>
              ))}
            {(p.extraFolders ?? []).map((f) => (
              <Folder key={f.name} name={folderName(f.name)}>
                {f.stills.map((st) => (
                  <Still key={st.id} id={st.id} component={st.component} width={st.width} height={st.height} defaultProps={{ ...(st.defaultProps ?? {}), project: p.id }} />
                ))}
              </Folder>
            ))}
            <Folder name={`${folderName(p.id)}-Video`}>
              {videos.map((v) => (
                <Composition
                  key={v.videoId}
                  id={v.videoId as string}
                  schema={StudioCompositionSchema}
                  component={Video}
                  durationInFrames={episodeDuration(p, v.ep)}
                  fps={p.fps}
                  width={p.width}
                  height={p.height}
                  defaultProps={{
                    ep: v.ep,
                    project: p.id,
                    voiceoverSrc: v.voiceoverSrc ?? "",
                    srtPath: v.srtPath ?? "",
                    showSubtitles: Boolean(v.srtPath),
                    subtitle: defaultSubtitle,
                    watermark: p.watermark?.(v.ep),
                  }}
                />
              ))}
              {(p.variants ?? []).flatMap((variant) =>
                videos.map((v) => (
                  <Composition
                    key={`${v.videoId}-${variant.profileId}`}
                    id={`${v.videoId}-${folderName(variant.profileId)}`}
                    schema={StudioCompositionSchema}
                    component={Video}
                    durationInFrames={episodeDuration({ ...p, fps: variant.fps }, v.ep)}
                    fps={variant.fps}
                    width={variant.width}
                    height={variant.height}
                    defaultProps={{
                      ep: v.ep,
                    project: p.id,
                      voiceoverSrc: v.voiceoverSrc ?? "",
                      srtPath: v.srtPath ?? "",
                      showSubtitles: Boolean(v.srtPath),
                      subtitle: defaultSubtitle,
                      watermark: p.watermark?.(v.ep),
                    }}
                  />
                )),
              )}
            </Folder>
          </Folder>
        );
      })}
    </>
  );
  return Root;
};
