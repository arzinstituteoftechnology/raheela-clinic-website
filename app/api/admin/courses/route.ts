import { NextResponse } from "next/server";
import { ensureTables, getPool } from "@/lib/db";
import { isAdmin } from "@/lib/adminAuth";
export const runtime="nodejs"; export const dynamic="force-dynamic";
export async function GET(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  await ensureTables(); const [rows]=await getPool().query("SELECT * FROM courses ORDER BY id"); return NextResponse.json({ok:true,courses:rows}); }
export async function POST(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  const b=await req.json().catch(()=>({})) as {name?:string;durationDays?:number;price?:number;description?:string};
  if(!b.name?.trim())return NextResponse.json({ok:false},{status:400});
  await ensureTables(); await getPool().execute("INSERT INTO courses (name,duration_days,price,description) VALUES (?,?,?,?)",
    [b.name.trim().slice(0,160),Math.max(1,Number(b.durationDays)||30),Math.max(0,Number(b.price)||0),(b.description||"").slice(0,2000)]);
  return NextResponse.json({ok:true}); }
export async function PATCH(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  const b=await req.json().catch(()=>({})) as {id?:number;name?:string;durationDays?:number;price?:number;description?:string;active?:boolean};
  if(!b.id)return NextResponse.json({ok:false},{status:400});
  await getPool().execute("UPDATE courses SET name=COALESCE(?,name),duration_days=COALESCE(?,duration_days),price=COALESCE(?,price),description=COALESCE(?,description),active=COALESCE(?,active) WHERE id=?",
    [b.name??null,b.durationDays??null,b.price??null,b.description??null,b.active===undefined?null:(b.active?1:0),b.id]);
  return NextResponse.json({ok:true}); }
export async function DELETE(req:Request){ if(!isAdmin(req))return NextResponse.json({ok:false},{status:401});
  const id=new URL(req.url).searchParams.get("id"); if(!id)return NextResponse.json({ok:false},{status:400});
  await getPool().execute("DELETE FROM courses WHERE id=?",[id]); return NextResponse.json({ok:true}); }
