import { NextResponse } from "next/server";
import { ensureTables, getPool } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
import { pkToday } from "@/lib/patientAuth";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  await ensureTables();
  const [rows]=await getPool().query(`SELECT e.*,p.name AS patient_name,p.phone AS patient_phone,c.name AS course_name,c.duration_days,c.price,
    (SELECT COUNT(*) FROM course_days d WHERE d.enrollment_id=e.id AND d.taken=1) AS days_taken
    FROM enrollments e JOIN patient_accounts p ON p.id=e.patient_id JOIN courses c ON c.id=e.course_id ORDER BY e.id DESC LIMIT 300`);
  return NextResponse.json({ok:true,enrollments:rows,today:pkToday()}); }
export async function PATCH(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  const b=await req.json().catch(()=>({})) as {id?:number;action?:string;date?:string;taken?:boolean;phone?:string;title?:string;detail?:string};
  const db=getPool(); await ensureTables();
  if(b.action==="record"){ if(!b.phone||!b.title)return NextResponse.json({ok:false},{status:400});
    await db.execute("INSERT INTO patient_records (phone,title,detail) VALUES (?,?,?)",[b.phone.replace(/[^0-9]/g,"").replace(/^92/,"0"),b.title.slice(0,200),(b.detail||"").slice(0,2000)]);
    return NextResponse.json({ok:true}); }
  if(!b.id)return NextResponse.json({ok:false},{status:400});
  if(b.action==="verify") await db.execute("UPDATE enrollments SET payment_status='verified',status='active',start_date=? WHERE id=?",[pkToday(),b.id]);
  else if(b.action==="reject") await db.execute("UPDATE enrollments SET payment_status='rejected',status='cancelled' WHERE id=?",[b.id]);
  else if(b.action==="complete") await db.execute("UPDATE enrollments SET status='completed' WHERE id=?",[b.id]);
  else if(b.action==="mark_day") await db.execute("INSERT INTO course_days (enrollment_id,day_date,taken,marked_by) VALUES (?,?,?,'staff') ON DUPLICATE KEY UPDATE taken=VALUES(taken),marked_by='staff'",
    [b.id,b.date||pkToday(),b.taken===false?0:1]);
  else return NextResponse.json({ok:false},{status:400});
  return NextResponse.json({ok:true}); }
