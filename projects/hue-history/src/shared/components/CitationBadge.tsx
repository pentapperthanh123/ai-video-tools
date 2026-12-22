import React from "react";
import { Img, staticFile } from "remotion";
import { RoleAvatar, type RoleGroup } from "../avatars/RoleAvatar";
import { PaperClip, PushPin, Tape, type Attach } from "../InfoProps";
import { GrainOverlay } from "../Paper";
import entitiesRaw from "../../../data/entities.json";
import { C, FONT_BODY, RADIUS, STROKE, hardShadow } from "../tokens";

export type EntityAvatarType = "archival_portrait" | "role_icon";

export type EntityRecord = {
  readonly id: string;
  readonly full_name: string;
  readonly role_subtitle: string;
  readonly is_living: boolean;
  readonly era: string;
  readonly role_group: RoleGroup;
  readonly avatar_type: EntityAvatarType;
  readonly avatar_path: string;
  readonly source_url: string;
  readonly license: string;
  readonly attribution: string;
};

export const ENTITIES: Record<string, EntityRecord> = entitiesRaw.entities as Record<string, EntityRecord>;

export type CitationBadgeProps = {
  readonly id?: string;
  readonly entityId: string;
  readonly width?: number;
  readonly tabLabel?: string;
  readonly tabColor?: string;
  readonly attach?: readonly Attach[];
  readonly avatarShape?: "circle" | "polaroid";
  readonly highlightNote?: string;
  readonly shadow?: string;
  readonly bg?: string;
  readonly style?: React.CSSProperties;
};

/**
 * Series-wide modular person/scholar/historical citation card.
 * Enforces identity completeness: avatar + exact full_name + role_subtitle (4-9 words) + source/role indicator.
 * All data resolved dynamically from projects/hue-history/data/entities.json.
 */
export const CitationBadge: React.FC<CitationBadgeProps> = ({
  id,
  entityId,
  width = 390,
  tabLabel = "THEO NGHIÊN CỨU",
  tabColor = C.silver,
  attach = ["clip"],
  avatarShape = "circle",
  highlightNote,
  shadow = C.indigo,
  bg = C.paperCard,
  style,
}) => {
  const entity = ENTITIES[entityId];
  if (!entity) {
    throw new Error(`CitationBadge CRITICAL [citation_missing_identity]: Unknown entityId "${entityId}" in projects/hue-history/data/entities.json.`);
  }
  if (!entity.full_name?.trim() || !entity.role_subtitle?.trim()) {
    throw new Error(`CitationBadge CRITICAL [citation_missing_identity]: Entity "${entityId}" lacks full_name or role_subtitle.`);
  }
  if (entity.avatar_type === "archival_portrait" && (!entity.license?.trim() || !entity.source_url?.trim() || !entity.avatar_path?.trim())) {
    throw new Error(`CitationBadge CRITICAL [unlicensed_or_wrong_subject_avatar]: Entity "${entityId}" lacks license, source_url, or avatar_path.`);
  }

  const cardId = id ?? `cite-${entity.id}`;
  const isPortrait = entity.avatar_type === "archival_portrait";
  const avatarSize = width < 330 ? 68 : 82;

  return (
    <div
      data-layer-type="ui_card"
      data-id={cardId}
      data-citation-entity={entity.id}
      data-citation-name={entity.full_name}
      data-citation-subtitle={entity.role_subtitle}
      data-avatar-type={entity.avatar_type}
      data-avatar-license={entity.license}
      data-avatar-source={entity.source_url}
      data-has-avatar="true"
      style={{ position: "relative", width, ...style }}
    >
      {tabLabel ? (
        <div
          data-layer-type="ui_pill"
          data-parent-id={cardId}
          style={{
            display: "inline-block",
            marginLeft: 18,
            backgroundColor: tabColor,
            border: `${STROKE.mid}px solid ${C.ink}`,
            borderBottom: "none",
            borderRadius: "12px 12px 0 0",
            padding: "4px 14px 2px",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 20,
            letterSpacing: 0.8,
            color: C.ink,
            position: "relative",
            top: 2,
          }}
        >
          {tabLabel}
        </div>
      ) : null}

      <div
        data-card-body="true"
        style={{
          position: "relative",
          backgroundColor: bg,
          border: `${STROKE.mid}px solid ${C.ink}`,
          borderRadius: RADIUS.card,
          boxShadow: hardShadow(shadow, 8),
          padding: attach.includes("clip") ? "12px 46px 12px 14px" : "12px 16px",
          fontFamily: FONT_BODY,
          overflow: "visible",
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.card, overflow: "hidden", pointerEvents: "none" }}>
          <GrainOverlay opacity={0.65} seed={13} />
        </div>

        <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 12 }}>
          {/* Framed Avatar + micro classification label */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
            <div
              style={{
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarShape === "circle" ? "50%" : 8,
                border: `${STROKE.mid}px solid ${C.ink}`,
                boxShadow: hardShadow(C.ink, 4),
                overflow: "hidden",
                backgroundColor: C.paperDeep,
                position: "relative",
              }}
            >
              {isPortrait ? (
                <>
                  <Img src={staticFile(entity.avatar_path)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundImage: "radial-gradient(rgba(30,30,30,0.16) 1px, transparent 1.4px)",
                      backgroundSize: "5px 5px",
                      mixBlendMode: "multiply",
                      pointerEvents: "none",
                    }}
                  />
                </>
              ) : (
                <RoleAvatar role={entity.role_group} size={avatarSize} />
              )}
            </div>
            <div
              style={{
                backgroundColor: isPortrait ? C.indigo : C.paperDeep,
                color: isPortrait ? C.paper : C.indigoSoft,
                border: `2px solid ${C.ink}`,
                borderRadius: 5,
                padding: "1px 6px",
                fontSize: 11,
                fontWeight: 900,
                letterSpacing: 0.3,
                whiteSpace: "nowrap",
              }}
            >
              {isPortrait ? `TƯ LIỆU${entity.era ? ` · ${entity.era}` : ""}` : entity.era || "VAI TRÒ"}
            </div>
          </div>

          {/* Identity Text Stack */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: width < 330 ? 22 : 25, fontWeight: 900, color: C.ink, lineHeight: 1.15 }}>
              {entity.full_name}
            </div>
            <div style={{ fontSize: width < 330 ? 17 : 19, fontWeight: 700, color: C.terracotta, lineHeight: 1.2, marginTop: 3 }}>
              {entity.role_subtitle}
            </div>
            {highlightNote ? (
              <div
                style={{
                  marginTop: 6,
                  paddingTop: 5,
                  borderTop: `2px dashed ${C.paperShade}`,
                  fontSize: width < 330 ? 17 : 19,
                  fontWeight: 800,
                  color: C.indigo,
                  lineHeight: 1.22,
                }}
              >
                {highlightNote}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {attach.includes("clip") ? <PaperClip style={{ right: 10, top: tabLabel ? -8 : -40, zIndex: 6 }} /> : null}
      {attach.includes("pin") ? <PushPin style={{ right: 14, top: tabLabel ? -8 : -20, zIndex: 6 }} /> : null}
      {attach.includes("tape") ? (
        tabLabel ? <Tape w={88} style={{ right: -28, top: 18 }} rotate={36} /> : <Tape style={{ left: width / 2 - 48, top: -14 }} rotate={-4} />
      ) : null}
    </div>
  );
};

