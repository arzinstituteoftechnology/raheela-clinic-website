import { createHash } from "crypto";
// SHA-256 of admin password "clinic2026" (change via ADMIN_PASSWORD_HASH env)
const DEFAULT_HASH = "ec189984c5b36432f04401eb55b916a4801153d10b627bc4cc590382e27d1aa8";
export function isAdmin(req: Request): boolean {
  const pw = req.headers.get("x-admin-password") || "";
  return createHash("sha256").update(pw).digest("hex") === (process.env.ADMIN_PASSWORD_HASH || DEFAULT_HASH);
}
