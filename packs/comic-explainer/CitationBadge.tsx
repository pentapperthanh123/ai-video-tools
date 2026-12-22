import React from "react";
import type { EntityRecord } from "@core/contracts/entity";
import type { RelativeRect } from "@core/contracts/layout";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { fontsOf, rx, ry, useContainer } from "./geometry";
import { RoleAvatar, type RoleGroup } from "./RoleAvatar";

/** Average glyph advance as a share of font size (Latin/Vietnamese body fonts); deliberately a little wide. */
const AVG_CHAR = 0.56;
const linesFor = (text: string, size: number, width: number) =>
  text ? Math.max(1, Math.ceil((text.length * size * AVG_CHAR) / Math.max(1, width))) : 0;

/**
 * Largest name size (≤ maxSize) whose stacked text — name, subtitle (0.62×), quote (0.7×), with their line
 * heights and gaps — fits the text column. Pure arithmetic (no DOM measuring), so every frame is deterministic.
 */
export const fitNameSize = (o: {
  readonly maxSize: number;
  readonly textW: number;
  readonly textH: number;
  readonly name: string;
  readonly subtitle: string;
  readonly quote: string;
}): number => {
  for (let s = Math.max(8, o.maxSize); s > 8; s--) {
    const sub = Math.round(s * 0.62);
    const q = Math.round(s * 0.7);
    const gap = Math.round(s * 0.25);
    const height =
      linesFor(o.name, s, o.textW) * s * 1.15 +
      gap +
      linesFor(o.subtitle, sub, o.textW) * sub * 1.25 +
      (o.quote ? gap + Math.round(s * 0.2) + linesFor(o.quote, q, o.textW) * q * 1.35 : 0);
    if (height <= o.textH) return s;
  }
  return 8;
};

/**
 * Who-said-it badge: avatar + full name + role subtitle + quote. The ENTITY RECORD is passed in by the
 * project (from its data/entities.json) — the pack never imports project data. Emits data-citation-*
 * attributes that core/qa/layout_logic_qa.py checks against the project's entities.json.
 * `avatar` overrides the neutral role icon (e.g. a licensed archival portrait rendered by the project).
 */
export const CitationBadge: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly entity: EntityRecord;
  readonly rect: RelativeRect;
  readonly quote?: React.ReactNode;
  readonly avatar?: React.ReactNode;
  readonly parentId?: string;
}> = ({ id, theme: t, entity, rect, quote, avatar, parentId }) => {
  const { w: cw, h: ch } = useContainer();
  const w = rx(rect.w, cw);
  const h = ry(rect.h, ch);
  const f = fontsOf(t);
  const avatarSize = Math.round(Math.min(h * 0.62, w * 0.26));
  const pad = Math.round(avatarSize * 0.18);
  const nameSize = fitNameSize({
    maxSize: Math.round(avatarSize * 0.3),
    textW: w - 2 * pad - avatarSize - Math.round(avatarSize * 0.22),
    textH: h - 2 * pad,
    name: entity.full_name,
    subtitle: entity.role_subtitle,
    quote: typeof quote === "string" ? quote : quote ? " ".repeat(60) : "",
  });
  const shadow = t.shadow.mode === "none" ? undefined : `${t.shadow.offsetX * 0.6}px ${t.shadow.offsetY * 0.6}px 0 ${t.shadow.color}`;
  return (
    <div
      {...qaAttrs({
        id,
        layer: "ui_card",
        parentId,
        extra: {
          "citation-entity": entity.id,
          "citation-name": entity.full_name,
          "citation-subtitle": entity.role_subtitle,
          "avatar-type": entity.avatar_type,
          "avatar-license": entity.license,
          "avatar-source": entity.source_url,
          "has-avatar": true,
        },
      })}
      style={{
        position: "absolute",
        left: rx(rect.x, cw),
        top: ry(rect.y, ch),
        width: w,
        height: h,
        boxSizing: "border-box",
        display: "flex",
        gap: Math.round(avatarSize * 0.22),
        alignItems: "center",
        padding: pad,
        backgroundColor: t.palette.surface,
        border: `${t.stroke.mid}px solid ${t.palette.ink}`,
        borderRadius: t.radius.card,
        boxShadow: shadow,
        fontFamily: f.body,
        color: t.palette.ink,
        overflow: "hidden",
      }}
    >
      <div style={{ flex: "none", width: avatarSize, height: avatarSize, borderRadius: t.radius.chip, overflow: "hidden", border: `${t.stroke.thin}px solid ${t.palette.ink}` }}>
        {avatar ?? <RoleAvatar theme={t} role={entity.role_group as RoleGroup} size={avatarSize} />}
      </div>
      <div data-card-body="true" style={{ display: "flex", flexDirection: "column", gap: Math.round(nameSize * 0.25), minWidth: 0 }}>
        <div style={{ fontFamily: f.display, fontWeight: 700, fontSize: nameSize, lineHeight: 1.15 }}>{entity.full_name}</div>
        <div style={{ fontSize: Math.round(nameSize * 0.62), fontWeight: 600, color: t.palette.inkMuted, lineHeight: 1.25 }}>{entity.role_subtitle}</div>
        {quote ? <div style={{ fontSize: Math.round(nameSize * 0.7), lineHeight: 1.35, marginTop: Math.round(nameSize * 0.2) }}>{quote}</div> : null}
      </div>
    </div>
  );
};
