import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { SEED_MEDICINES } from "@/lib/seed";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ ok: true, medicines: SEED_MEDICINES });
  try {
    await ensureTables();
    const [rows] = await getPool().query(
      "SELECT id, name, category, price, stock, icon, description AS `desc` FROM medicines ORDER BY id");
    return NextResponse.json({ ok: true, medicines: rows });
  } catch { return NextResponse.json({ ok: true, medicines: SEED_MEDICINES }); }
}
