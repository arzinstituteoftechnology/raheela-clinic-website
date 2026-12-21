import { NextResponse } from "next/server";
import { ensureTables, getPool, isDbConfigured } from "@/lib/db";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(){
  if(!isDbConfigured()) return NextResponse.json({ok:true,courses:[]});
  try{ await ensureTables(); const [rows]=await getPool().query("SELECT id,name,duration_days,price,description FROM courses WHERE active=1 ORDER BY id");
    return NextResponse.json({ok:true,courses:rows}); }catch{ return NextResponse.json({ok:true,courses:[]}); }
}
