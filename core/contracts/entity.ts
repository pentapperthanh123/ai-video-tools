export type EntityAvatarType = "archival_portrait" | "role_icon";

export type RoleGroup =
  | "scholar_researcher"
  | "historian_classic"
  | "engineer_architect"
  | "monarch_official"
  | "monk_clergy"
  | "artisan_folk"
  | "chronicler_book";

export interface EntityRecord {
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
}
