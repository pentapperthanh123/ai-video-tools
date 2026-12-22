// Channel layer contracts (mirror of core/contracts/models.py: ChannelManifest, OriginLock).
// Generic: no channel, region or project names live here.
import { z } from "zod";

const SLUG = /^[a-z0-9_-]+$/;
const SHA256 = /^[0-9a-f]{64}$/;

export const PART_MODES = ["link", "extend", "fork"] as const;
export type PartMode = (typeof PART_MODES)[number];

export const CHANNEL_PART_NAMES = ["coreSkills", "categorySkills", "visualTheme", "packs", "voice", "audioPalette", "qaRules"] as const;
export type ChannelPartName = (typeof CHANNEL_PART_NAMES)[number];

export const CHANNEL_TASKS = ["research", "script", "visual", "audio", "qa", "3d"] as const;
export type ChannelTask = (typeof CHANNEL_TASKS)[number];

export const ChannelPartSpecSchema = z
  .object({
    mode: z.enum(PART_MODES).default("link"),
    source: z.string().regex(/^(blueprint|channel):[a-z0-9_-]+$/),
    override: z.string().nullable().optional(),
    fork: z.string().nullable().optional(),
    note: z.string().nullable().optional(),
  })
  .strict();

export const KnowledgeMountSchema = z
  .object({
    id: z.string().regex(SLUG),
    access: z.enum(["ro", "rw"]).default("ro"),
    mode: z.enum(["link", "fork"]).default("link"),
    path: z.string(),
  })
  .strict();

export const ChannelPartsSchema = z
  .object({
    coreSkills: ChannelPartSpecSchema,
    categorySkills: ChannelPartSpecSchema,
    visualTheme: ChannelPartSpecSchema,
    packs: ChannelPartSpecSchema,
    voice: ChannelPartSpecSchema,
    audioPalette: ChannelPartSpecSchema,
    qaRules: ChannelPartSpecSchema,
    knowledge: z.array(KnowledgeMountSchema).default([]),
  })
  .strict();

export const ChannelManifestSchema = z
  .object({
    schemaVersion: z.string().default("1.0"),
    channelId: z.string().regex(SLUG),
    title: z.string().nullable().optional(),
    status: z.enum(["active", "draft", "archived", "template"]).default("active"),
    category: z.string().regex(SLUG),
    extendsBlueprint: z.string().regex(SLUG),
    defaultProfile: z.string(),
    contentRoot: z.string(),
    projectRoot: z.string().nullable().optional(),
    clonedFrom: z.string().nullable().optional(),
    archivedFrom: z.string().nullable().optional(),
    parts: ChannelPartsSchema,
  })
  .strict();

const LockedFileSchema = z.object({ path: z.string(), sha256: z.string().regex(SHA256) }).strict();

export const OriginLockSchema = z
  .object({
    lockVersion: z.literal(1),
    channelId: z.string().regex(SLUG),
    note: z.string().nullable().optional(),
    parts: z.record(
      z.string(),
      z
        .object({
          mode: z.enum(PART_MODES),
          source: z.string(),
          sha256: z.string().regex(SHA256),
          files: z.record(z.string(), z.string()).default({}),
          override: LockedFileSchema.nullable().optional(),
          fork: LockedFileSchema.nullable().optional(),
        })
        .strict(),
    ),
    knowledge: z.record(
      z.string(),
      z
        .object({
          access: z.enum(["ro", "rw"]),
          mode: z.enum(["link", "fork"]),
          path: z.string(),
          sha256: z.string().regex(SHA256),
          fileCount: z.number().int().min(0),
          files: z.record(z.string(), z.string()).default({}),
        })
        .strict(),
    ),
    generated: z.record(z.string(), z.string()).default({}),
  })
  .strict();

export type ChannelPartSpec = z.infer<typeof ChannelPartSpecSchema>;
export type KnowledgeMount = z.infer<typeof KnowledgeMountSchema>;
export type ChannelManifest = z.infer<typeof ChannelManifestSchema>;
export type OriginLock = z.infer<typeof OriginLockSchema>;
