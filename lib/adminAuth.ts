import { createHash } from "crypto";
// SHA-256 of admin password (change via ADMIN_PASSWORD_HASH env)
const DEFAULT_HASH = "bb1578e30468a2d01599da76959b4a2d60a87b2724cc8c9e6bba7e51ebc8479f";
export function isAdmin(req: Request): boolean {
  const pw = req.headers.get("x-admin-password") || "";
  return createHash("sha256").update(pw).digest("hex") === (process.env.ADMIN_PASSWORD_HASH || DEFAULT_HASH);
}
