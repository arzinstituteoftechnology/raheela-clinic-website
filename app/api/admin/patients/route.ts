import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  await ensureTables();
  const [appts] = await getPool().query("SELECT name, phone, date, slot, symptoms, status FROM appointments ORDER BY date DESC");
  const [orders] = await getPool().query("SELECT id, name, phone, total, status, created_at FROM orders ORDER BY id DESC");
  const map = new Map<string, { name: string; phone: string; appointments: unknown[]; orders: unknown[] }>();
  for (const a of appts as { name: string; phone: string }[]) {
    if (!map.has(a.phone)) map.set(a.phone, { name: a.name, phone: a.phone, appointments: [], orders: [] });
    map.get(a.phone)!.appointments.push(a);
  }
  for (const o of orders as { name: string; phone: string }[]) {
    if (!map.has(o.phone)) map.set(o.phone, { name: o.name, phone: o.phone, appointments: [], orders: [] });
    map.get(o.phone)!.orders.push(o);
  }
  return NextResponse.json({ ok: true, patients: [...map.values()] });
}
