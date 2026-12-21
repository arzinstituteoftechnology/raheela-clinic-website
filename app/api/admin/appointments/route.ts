import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
import { pkToday } from "@/lib/patientAuth";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  await ensureTables();
  const [rows] = await getPool().query("SELECT * FROM appointments ORDER BY date DESC, id LIMIT 500");
  return NextResponse.json({ ok: true, appointments: rows, today: pkToday() });
}
export async function POST(req: Request) { // counter booking: fee cash received, verified
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as {name?:string;phone?:string;slot?:string;symptoms?:string;age?:string;disease?:string};
  if (!b.name?.trim() || !b.phone?.trim()) return NextResponse.json({ ok:false, error:"Naam aur phone lazmi" }, { status:400 });
  await ensureTables(); const db=getPool(); const date=pkToday();
  const [cnt]=await db.execute("SELECT COUNT(*) AS c FROM appointments WHERE date=?",[date]);
  const token="A-"+(((cnt as {c:number}[])[0]?.c??0)+1);
  await db.execute(`INSERT INTO appointments (name,phone,date,slot,symptoms,fee,payment_method,payment_status,status,token,age,disease)
    VALUES (?,?,?,?,?,1500,'counter','verified','confirmed',?,?,?)`,
    [b.name.trim().slice(0,120),b.phone.trim().slice(0,40),date,b.slot||"09:00",(b.symptoms||"").slice(0,1000)||null,token,(b.age||"").slice(0,20)||null,(b.disease||"").slice(0,200)||null]);
  return NextResponse.json({ ok:true, token });
}
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const b = await req.json().catch(() => ({})) as { id?: number; status?: string; action?: string;
    age?:string; disease?:string; history?:string; oldMedicine?:string; symptoms?:string };
  if (!b.id) return NextResponse.json({ ok: false }, { status: 400 });
  await ensureTables(); const db=getPool();
  if (b.action==="verify_payment") await db.execute("UPDATE appointments SET payment_status='verified',status='confirmed' WHERE id=?",[b.id]);
  else if (b.action==="reject_payment") await db.execute("UPDATE appointments SET payment_status='rejected' WHERE id=?",[b.id]);
  else if (b.action==="call") await db.execute("UPDATE appointments SET queue_status='called' WHERE id=?",[b.id]);
  else if (b.action==="done") await db.execute("UPDATE appointments SET queue_status='done',status='done' WHERE id=?",[b.id]);
  else if (b.action==="file") await db.execute("UPDATE appointments SET age=?,disease=?,history=?,old_medicine=?,symptoms=COALESCE(?,symptoms) WHERE id=?",
    [(b.age||"").slice(0,20)||null,(b.disease||"").slice(0,200)||null,(b.history||"").slice(0,2000)||null,(b.oldMedicine||"").slice(0,2000)||null,b.symptoms?.slice(0,1000)||null,b.id]);
  else if (["pending","confirmed","cancelled","done"].includes(b.status||""))
    await db.execute("UPDATE appointments SET status=? WHERE id=?",[b.status as string,b.id]);
  else return NextResponse.json({ ok:false }, { status:400 });
  return NextResponse.json({ ok: true });
}
