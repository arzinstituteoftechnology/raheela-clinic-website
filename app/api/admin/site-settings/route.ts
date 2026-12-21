import { NextResponse } from "next/server";
import { ensureSettingsTable, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KEYS = ["doctor_name", "doctor_title", "doctor_bio", "doctor_photo"] as const;

export async function POST(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  await ensureSettingsTable();
  for (const key of KEYS) {
    if (!(key in body)) continue;
    let value = body[key];
    if (value === null || value === "") value = null;
    else value = String(value).slice(0, key === "doctor_photo" ? 2_000_000 : 2000);
    if (key === "doctor_photo" && value && !value.startsWith("data:image/")) {
      return NextResponse.json({ ok: false, error: "Photo format theek nahi" }, { status: 400 });
    }
    await getPool().execute(
      "INSERT INTO site_settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
      [key, value],
    );
  }
  return NextResponse.json({ ok: true });
}
