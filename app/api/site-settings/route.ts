import { NextResponse } from "next/server";
import { ensureSettingsTable, getPool, isDbConfigured } from "@/lib/db";
import { DOCTOR_DEFAULTS } from "@/lib/doctor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const settings = { ...DOCTOR_DEFAULTS };
  if (isDbConfigured()) {
    try {
      await ensureSettingsTable();
      const [rows] = await getPool().query(
        "SELECT `key`, value FROM site_settings WHERE `key` IN ('doctor_name','doctor_title','doctor_bio','doctor_photo')",
      );
      for (const r of rows as { key: string; value: string | null }[]) {
        if (r.value) (settings as Record<string, string | null>)[r.key] = r.value;
      }
    } catch {
      // fall back to defaults
    }
  }
  return NextResponse.json({ ok: true, settings });
}
