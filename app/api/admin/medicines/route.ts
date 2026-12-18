import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  await ensureTables();
  const [rows] = await getPool().query("SELECT id, name, category, price, stock, icon, description AS `desc` FROM medicines ORDER BY id");
  return NextResponse.json({ ok: true, medicines: rows });
}
export async function POST(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as { name?: string; category?: string; price?: number; stock?: number; icon?: string; desc?: string };
  if (!b.name) return NextResponse.json({ ok: false }, { status: 400 });
  await ensureTables();
  await getPool().execute("INSERT INTO medicines (name, category, price, stock, icon, description) VALUES (?,?,?,?,?,?)",
    [b.name.slice(0, 160), (b.category || "").slice(0, 80), Number(b.price) || 0, Number(b.stock) || 0, (b.icon || "🌿").slice(0, 16), (b.desc || "").slice(0, 300)]);
  return NextResponse.json({ ok: true });
}
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as { id?: number; price?: number; stock?: number };
  if (!b.id) return NextResponse.json({ ok: false }, { status: 400 });
  await getPool().execute("UPDATE medicines SET price = ?, stock = ? WHERE id = ?", [Number(b.price) || 0, Number(b.stock) || 0, b.id]);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  await getPool().execute("DELETE FROM medicines WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
