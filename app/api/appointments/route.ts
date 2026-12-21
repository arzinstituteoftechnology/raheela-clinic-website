import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { TIME_SLOTS } from "@/lib/seed";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get("date") || "";
  if (!isDbConfigured() || !date) return NextResponse.json({ ok: true, booked: [] });
  try {
    await ensureTables();
    const [rows] = await getPool().execute(
      "SELECT slot FROM appointments WHERE date = ? AND status != 'cancelled'", [date]);
    return NextResponse.json({ ok: true, booked: (rows as { slot: string }[]).map((r) => r.slot) });
  } catch { return NextResponse.json({ ok: true, booked: [] }); }
}

export async function POST(req: Request) {
  let b: { name?: string; phone?: string; date?: string; slot?: string; symptoms?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const name = (b.name || "").trim().slice(0, 120);
  const phone = (b.phone || "").trim().slice(0, 40);
  const date = (b.date || "").trim();
  const slot = (b.slot || "").trim();
  const symptoms = (b.symptoms || "").trim().slice(0, 1000);
  if (!name || !phone || !date || !slot) return NextResponse.json({ ok: false, error: "Sab fields lazmi hain" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIME_SLOTS.includes(slot))
    return NextResponse.json({ ok: false, error: "Date ya time slot theek nahi" }, { status: 400 });
  // Reject past dates / past same-day slots / Sundays in Pakistan time.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((x) => x.type === t)?.value || "00";
  const todayPk = `${get("year")}-${get("month")}-${get("day")}`;
  const nowMinutes = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  if (date < todayPk)
    return NextResponse.json({ ok: false, error: "Ye date guzar chuki hai — aaj ya aane wali date select karein" }, { status: 400 });
  if (new Date(date + "T12:00:00Z").getUTCDay() === 0)
    return NextResponse.json({ ok: false, error: "Sunday ko clinic band hota hai — koi aur din select karein" }, { status: 400 });
  if (date === todayPk) {
    const [h, m] = slot.split(":").map(Number);
    if (h * 60 + m <= nowMinutes)
      return NextResponse.json({ ok: false, error: "Ye time guzar chuka hai — koi aur slot select karein" }, { status: 400 });
  }
  if (!isDbConfigured()) return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  try {
    await ensureTables();
    await getPool().execute(
      "INSERT INTO appointments (name, phone, date, slot, symptoms) VALUES (?,?,?,?,?)",
      [name, phone, date, slot, symptoms || null]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") return NextResponse.json({ ok: false, error: "Ye slot pehle se book hai, doosra slot select karein" }, { status: 409 });
    return NextResponse.json({ ok: false, error: "Save nahi ho saka" }, { status: 500 });
  }
}
