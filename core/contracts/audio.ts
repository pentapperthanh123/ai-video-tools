export interface BusConfig {
  readonly voGainDb: number;
  readonly duckThreshold: number;
  readonly duckRatio: number;
  readonly duckAttackMs: number;
  readonly duckReleaseMs: number;
}

export interface AudioCue {
  readonly id: string;
  readonly asset?: string;
  readonly assets?: readonly string[];
  readonly beat?: string;
  readonly offset_s?: number;
  readonly time_s?: number;
  readonly anchor?: "intro" | "vo" | "outro";
  readonly x?: number;
  readonly gain_db?: number;
  readonly bgm_drop_before_ms?: number;
  readonly bgm_drop_db?: number;
  readonly group?: string;
  readonly pitch_jitter?: number;
  readonly gain_jitter_db?: number;
  /** Extension seam: provider-specific data (e.g. "<sfx-provider>.prompt"); the mixer ignores it. */
  readonly extensions?: Record<string, unknown>;
}

export interface AudioBedRegion {
  readonly id: string;
  readonly asset: string;
  readonly start_s: number;
  readonly end_s: number | "auto";
  readonly anchor?: "intro" | "vo" | "outro";
  readonly gain_db?: number;
  readonly fade_in_s?: number;
  readonly fade_out_s?: number;
}

export interface AudioCueSheet {
  readonly schemaVersion?: string;
  readonly episode: string;
  readonly title: string;
  readonly total_duration_s: number | "auto";
  readonly intro_outro?: "series" | "none";
  /** Sidechain that lowers bus 4 and 5 under the voice; missing keys keep the mixer defaults. */
  readonly ducking?: { readonly threshold?: number; readonly ratio?: number; readonly attack_ms?: number; readonly release_ms?: number };
  readonly bus1_vo: {
    readonly asset: string;
    readonly start_s: number;
    readonly gain_db: number;
  };
  readonly bus2_hero_sfx: readonly AudioCue[];
  readonly bus3_ui_sfx: readonly AudioCue[];
  readonly bus4_ambience: readonly AudioBedRegion[];
  readonly bus5_bgm: readonly AudioBedRegion[];
}

export interface SoundSourceRecord {
  readonly id: string;
  readonly path: string;
  readonly bus: string;
  readonly source: string;
  readonly author: string;
  readonly license: string;
  readonly url?: string;
  readonly duration_s: number;
  readonly sample_rate_hz: number;
}

