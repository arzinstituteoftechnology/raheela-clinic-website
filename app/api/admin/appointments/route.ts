import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  await ensureTables();
  const [rows] = await getPool().query("SELECT * FROM appointments ORDER BY date DESC, slot LIMIT 500");
  return NextResponse.json({ ok: true, appointments: rows });
}
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as { id?: number; status?: string };
  if (!b.id || !["pending", "confirmed", "cancelled", "done"].includes(b.status || "")) return NextResponse.json({ ok: false }, { status: 400 });
  await getPool().execute("UPDATE appointments SET status = ? WHERE id = ?", [b.status as string, b.id]);
  return NextResponse.json({ ok: true });
}
