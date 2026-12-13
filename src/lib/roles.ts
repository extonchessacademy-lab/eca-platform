export type Role = "STUDENT" | "PARENT" | "COACH" | "CONTENT_MANAGER" | "ADMIN";

export type Permission =
  | "learn"
  | "ai_review"
  | "billing"
  | "view_children"
  | "view_assigned_students"
  | "author_content"
  | "publish_content"
  | "moderate_reviews"
  | "manage_commerce";

const MATRIX: Record<Role, Permission[]> = {
  STUDENT: ["learn", "ai_review"],
  PARENT: ["billing", "view_children"],
  COACH: ["view_assigned_students", "author_content"],
  CONTENT_MANAGER: ["author_content", "publish_content"],
  ADMIN: ["learn", "ai_review", "billing", "view_children", "view_assigned_students", "author_content", "publish_content", "moderate_reviews", "manage_commerce"],
};

export function can(role: Role, permission: Permission): boolean {
  return MATRIX[role]?.includes(permission) ?? false;
}

/** Staff roles must use MFA (enforced in Clerk; checked again server-side). */
export function requiresMfa(role: Role): boolean {
  return role === "COACH" || role === "CONTENT_MANAGER" || role === "ADMIN";
}
