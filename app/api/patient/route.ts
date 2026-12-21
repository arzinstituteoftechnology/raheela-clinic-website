import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
import { hashPin, makeToken, newSalt, normPhone, patientFromReq, pkToday } from "@/lib/patientAuth";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function POST(req: Request){
  const b=await req.json().catch(()=>({})) as {action?:string;name?:string;phone?:string;pin?:string};
  const phone=normPhone(b.phone||""); const pin=(b.pin||"").trim();
  if(!/^03\d{9}$/.test(phone)||!/^\d{4,6}$/.test(pin)) return NextResponse.json({ok:false,error:"Mobile number (03xxxxxxxxx) aur 4-6 digit PIN lazmi hai"},{status:400});
  if(!isDbConfigured()) return NextResponse.json({ok:false,error:"Database configured nahi"},{status:503});
  await ensureTables(); const db=getPool();
  if(b.action==="signup"){
    const name=(b.name||"").trim().slice(0,120); if(!name) return NextResponse.json({ok:false,error:"Naam lazmi hai"},{status:400});
    const salt=newSalt();
    try{ await db.execute("INSERT INTO patient_accounts (name,phone,pin_hash,salt) VALUES (?,?,?,?)",[name,phone,hashPin(pin,salt),salt]); }
    catch(e){ if((e as {code?:string}).code==="ER_DUP_ENTRY") return NextResponse.json({ok:false,error:"Is number par account pehle se hai — login karein"},{status:409}); throw e; }
    const [r]=await db.execute("SELECT * FROM patient_accounts WHERE phone=?",[phone]); const p=(r as {pin_hash:string}[])[0];
    return NextResponse.json({ok:true,name,phone,token:makeToken(phone,p.pin_hash)});
  }
  const [r]=await db.execute("SELECT * FROM patient_accounts WHERE phone=?",[phone]);
  const p=(r as {name:string;pin_hash:string;salt:string}[])[0];
  if(!p||hashPin(pin,p.salt)!==p.pin_hash) return NextResponse.json({ok:false,error:"Number ya PIN ghalat hai"},{status:401});
  return NextResponse.json({ok:true,name:p.name,phone,token:makeToken(phone,p.pin_hash)});
}
export async function GET(req: Request){
  const p=await patientFromReq(req); if(!p) return NextResponse.json({ok:false,error:"Login karein"},{status:401});
  const db=getPool();
  const [appts]=await db.execute("SELECT id,name,phone,date,slot,symptoms,status,fee,payment_method,payment_status,token,queue_status FROM appointments WHERE REPLACE(REPLACE(phone,' ',''),'-','') LIKE ? ORDER BY date DESC LIMIT 100",["%"+p.phone.slice(1)]);
  const [orders]=await db.execute("SELECT id,total,status,created_at FROM orders WHERE REPLACE(REPLACE(phone,' ',''),'-','') LIKE ? ORDER BY id DESC LIMIT 100",["%"+p.phone.slice(1)]);
  const [enr]=await db.execute(`SELECT e.id,e.start_date,e.status,e.payment_status,e.payment_method,c.name AS course_name,c.duration_days,c.price,
    (SELECT COUNT(*) FROM course_days d WHERE d.enrollment_id=e.id AND d.taken=1) AS days_taken
    FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.patient_id=? ORDER BY e.id DESC`,[p.id]);
  const [days]=await db.execute(`SELECT d.enrollment_id,d.day_date,d.taken,d.marked_by FROM course_days d JOIN enrollments e ON e.id=d.enrollment_id WHERE e.patient_id=? ORDER BY d.day_date`,[p.id]);
  const [records]=await db.execute("SELECT id,title,detail,created_at FROM patient_records WHERE phone=? ORDER BY id DESC LIMIT 100",[p.phone]);
  return NextResponse.json({ok:true,patient:{name:p.name,phone:p.phone},today:pkToday(),appointments:appts,orders,enrollments:enr,courseDays:days,records});
}
export async function PATCH(req: Request){ // tick today's medicine
  const p=await patientFromReq(req); if(!p) return NextResponse.json({ok:false},{status:401});
  const b=await req.json().catch(()=>({})) as {enrollmentId?:number;taken?:boolean};
  if(!b.enrollmentId) return NextResponse.json({ok:false},{status:400});
  const db=getPool();
  const [r]=await db.execute("SELECT id,status FROM enrollments WHERE id=? AND patient_id=?",[b.enrollmentId,p.id]);
  const e=(r as {status:string}[])[0]; if(!e) return NextResponse.json({ok:false,error:"Course nahi mila"},{status:404});
  if(e.status!=="active") return NextResponse.json({ok:false,error:"Course abhi verified/active nahi — clinic payment verify karega"},{status:400});
  await db.execute("INSERT INTO course_days (enrollment_id,day_date,taken,marked_by) VALUES (?,?,?,'patient') ON DUPLICATE KEY UPDATE taken=VALUES(taken),marked_by='patient'",
    [b.enrollmentId,pkToday(),b.taken===false?0:1]);
  return NextResponse.json({ok:true});
}
