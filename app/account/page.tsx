"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { payLabel } from "@/lib/screenshot";
type Enr={id:number;course_name:string;duration_days:number;start_date:string;status:string;payment_status:string;days_taken:number};
type Day={enrollment_id:number;day_date:string;taken:number};
export default function AccountPage(){
  const [mode,setMode]=useState<"login"|"signup">("login");
  const [data,setData]=useState<{patient:{name:string;phone:string};today:string;appointments:{id:number;date:string;slot:string;token:string;status:string;payment_status:string;symptoms:string|null}[];orders:{id:number;total:number;status:string}[];enrollments:Enr[];courseDays:Day[];records:{id:number;title:string;detail:string|null;created_at:string}[]}|null>(null);
  const [msg,setMsg]=useState("");
  const headers=()=>({"x-patient-phone":localStorage.getItem("clinic-patient-phone")||"","x-patient-token":localStorage.getItem("clinic-patient-token")||""});
  const load=useCallback(async()=>{ const r=await fetch("/api/patient",{headers:headers()}); if(r.ok)setData(await r.json()); },[]);
  useEffect(()=>{ if(localStorage.getItem("clinic-patient-token"))load(); },[load]);
  async function submit(e:React.FormEvent<HTMLFormElement>){ e.preventDefault(); const fd=new FormData(e.currentTarget);
    const r=await fetch("/api/patient",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({action:mode,name:fd.get("name"),phone:fd.get("phone"),pin:fd.get("pin")})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok){setMsg("❌ "+(d.error||"Error"));return;}
    localStorage.setItem("clinic-patient-phone",d.phone); localStorage.setItem("clinic-patient-token",d.token); load(); }
  async function tick(id:number){ await fetch("/api/patient",{method:"PATCH",headers:{"Content-Type":"application/json",...headers()},body:JSON.stringify({enrollmentId:id,taken:true})}); load(); }
  if(!data) return <main className="admin-wrap"><h1>🧑 Patient Account</h1>
    <form className="form-box" onSubmit={submit}>
      <div className="slots">
        <button type="button" className={"slot"+(mode==="login"?" selected":"")} onClick={()=>setMode("login")}>Login</button>
        <button type="button" className={"slot"+(mode==="signup"?" selected":"")} onClick={()=>setMode("signup")}>Naya Account</button></div>
      {mode==="signup"&&<label>Naam<input name="name" required placeholder="Apna naam"/></label>}
      <label>Mobile number<input name="phone" required inputMode="tel" placeholder="03xxxxxxxxx"/></label>
      <label>PIN (4-6 digit)<input name="pin" required inputMode="numeric" type="password" placeholder="••••"/></label>
      <button className="btn btn-primary btn-lg full" type="submit">{mode==="login"?"Login Karein":"Account Banayein"}</button>
      {msg&&<p className="form-note err">{msg}</p>}
      <p className="form-note">Account se aap ki appointments, course progress aur medicine record maintain hoga.</p>
    </form></main>;
  const elapsed=(e:Enr)=>{ const s=new Date(String(e.start_date).slice(0,10)+"T12:00:00"); const t=new Date(data.today+"T12:00:00");
    return Math.max(0,Math.min(e.duration_days,Math.floor((t.getTime()-s.getTime())/86400000)+1)); };
  return <main className="admin-wrap wide"><h1>Assalam-o-Alaikum, {data.patient.name}</h1>
    <div className="row-btns"><Link className="btn btn-primary" href="/appointment">Appointment</Link>
      <Link className="btn btn-primary" href="/courses">Courses</Link>
      <button className="btn btn-ghost" onClick={()=>{localStorage.removeItem("clinic-patient-token");setData(null);}}>Logout</button></div>
    <h2>🌿 Mere Courses</h2>
    {data.enrollments.length===0&&<p>Abhi koi course nahi — <Link href="/courses">courses dekhein</Link></p>}
    {data.enrollments.map(e=>{ const el=e.status==="active"?elapsed(e):0; const missed=Math.max(0,el-Number(e.days_taken));
      const todayDone=data.courseDays.some(d=>d.enrollment_id===e.id&&String(d.day_date).slice(0,10)===data.today&&d.taken);
      return <article className="card" key={e.id}><strong>{e.course_name}</strong> <span className="badge">{e.status}</span> <span className="badge">{payLabel(e.payment_status)}</span>
        <p>Shuru: {String(e.start_date).slice(0,10)} · Kul {e.duration_days} din</p>
        <div className="progress"><div style={{width:Math.min(100,(Number(e.days_taken)/e.duration_days)*100)+"%"}}/></div>
        <p>✅ Medicine liye: <strong>{e.days_taken} din</strong> / {e.duration_days} · Guzre din: {el} · <strong>Missed: {missed} din</strong> · Baaki: {Math.max(0,e.duration_days-Number(e.days_taken))} din</p>
        {e.status==="active"&&(todayDone?<p className="form-note">✅ Aaj ki medicine entry ho gayi</p>
          :<button className="btn btn-primary" onClick={()=>tick(e.id)}>Aaj medicine le li ✓</button>)}
        {e.status==="pending"&&<p className="form-note">Clinic payment verify karega, phir course active hoga.</p>}
      </article>;})}
    <h2>📅 Meri Appointments</h2>
    {data.appointments.map(a=><article className="card" key={a.id}><strong>🎟️ {a.token||"-"}</strong> · {String(a.date).slice(0,10)} {a.slot}
      <span className="badge">{a.status}</span> <span className="badge">{payLabel(a.payment_status)}</span>{a.symptoms&&<p>{a.symptoms}</p>}</article>)}
    <h2>💊 Medicine / Doctor Record</h2>
    {data.records.map(r=><article className="card" key={r.id}><strong>{r.title}</strong><p>{r.detail}</p></article>)}
    {data.orders.map(o=><article className="card" key={"o"+o.id}>🛒 Order #{o.id} — Rs {o.total} ({o.status})</article>)}
    {data.records.length===0&&data.orders.length===0&&<p>Abhi record nahi.</p>}
  </main>;
}
