import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  await ensureTables();
  const [orders] = await getPool().query("SELECT * FROM orders ORDER BY id DESC LIMIT 500");
  const [items] = await getPool().query("SELECT * FROM order_items ORDER BY id");
  return NextResponse.json({ ok: true, orders, items });
}
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as { id?: number; status?: string };
  if (!b.id || !["pending", "delivered", "cancelled"].includes(b.status || "")) return NextResponse.json({ ok: false }, { status: 400 });
  await getPool().execute("UPDATE orders SET status = ? WHERE id = ?", [b.status as string, b.id]);
  return NextResponse.json({ ok: true });
}
