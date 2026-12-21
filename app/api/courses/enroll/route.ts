import { NextResponse } from "next/server";
import { ensureTables, getPool } from "@/lib/db";
import { patientFromReq, pkToday } from "@/lib/patientAuth";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function POST(req: Request){
  const p=await patientFromReq(req); if(!p) return NextResponse.json({ok:false,error:"Pehle account login karein"},{status:401});
  const b=await req.json().catch(()=>({})) as {courseId?:number;paymentMethod?:string;screenshot?:string};
  if(!b.courseId) return NextResponse.json({ok:false},{status:400});
  const method=["easypaisa","jazzcash","counter"].includes(b.paymentMethod||"")?b.paymentMethod!:"counter";
  const shot=method==="counter"?null:(b.screenshot||"").slice(0,900000);
  if(method!=="counter"&&!shot) return NextResponse.json({ok:false,error:"Payment screenshot lazmi hai"},{status:400});
  await ensureTables();
  await getPool().execute("INSERT INTO enrollments (patient_id,course_id,start_date,status,payment_method,payment_screenshot,payment_status) VALUES (?,?,?,'pending',?,?,?)",
    [p.id,b.courseId,pkToday(),method,shot,method==="counter"?"counter_unpaid":"pending_verification"]);
  return NextResponse.json({ok:true,message:"Enrollment mil gayi — clinic payment verify karke course active karega"});
}
