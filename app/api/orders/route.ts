import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Item = { name: string; price: number; qty: number };
export async function POST(req: Request) {
  let b: { name?: string; phone?: string; address?: string; method?: string; items?: Item[] };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const name = (b.name || "").trim().slice(0, 120);
  const phone = (b.phone || "").trim().slice(0, 40);
  const address = (b.address || "").trim().slice(0, 400);
  const method = b.method === "pickup" ? "pickup" : "cod";
  const items = Array.isArray(b.items) ? b.items.filter((i) => i && i.name && i.qty > 0).slice(0, 50) : [];
  if (!name || !phone || items.length === 0) return NextResponse.json({ ok: false, error: "Naam, phone aur items lazmi hain" }, { status: 400 });
  if (method === "cod" && !address) return NextResponse.json({ ok: false, error: "COD ke liye address lazmi hai" }, { status: 400 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  try {
    await ensureTables();
    const [res] = await getPool().execute(
      "INSERT INTO orders (name, phone, address, method, total) VALUES (?,?,?,?,?)",
      [name, phone, address, method, total]);
    const orderId = (res as { insertId: number }).insertId;
    for (const i of items) {
      await getPool().execute(
        "INSERT INTO order_items (order_id, medicine_name, price, qty) VALUES (?,?,?,?)",
        [orderId, i.name.slice(0, 160), i.price, i.qty]);
    }
    return NextResponse.json({ ok: true, orderId, total });
  } catch { return NextResponse.json({ ok: false, error: "Order save nahi ho saka" }, { status: 500 }); }
}
