"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CLINIC } from "@/lib/seed";
import { resizeScreenshot } from "@/lib/screenshot";
import ShopVoice from "@/components/ShopVoice";
type Course={id:number;name:string;duration_days:number;price:number;description:string|null};
export default function CoursesPage(){
  const [courses,setCourses]=useState<Course[]>([]);
  const [sel,setSel]=useState<Course|null>(null);
  const [method,setMethod]=useState("easypaisa"); const [shot,setShot]=useState(""); const [msg,setMsg]=useState("");
  const logged=typeof window!=="undefined"&&!!localStorage.getItem("clinic-patient-token");
  useEffect(()=>{fetch("/api/courses").then(r=>r.json()).then(d=>setCourses(d.courses||[])).catch(()=>{});},[]);
  async function enroll(){
    if(!sel)return;
    const res=await fetch("/api/courses/enroll",{method:"POST",headers:{"Content-Type":"application/json",
      "x-patient-phone":localStorage.getItem("clinic-patient-phone")||"","x-patient-token":localStorage.getItem("clinic-patient-token")||""},
      body:JSON.stringify({courseId:sel.id,paymentMethod:method,screenshot:shot})});
    const d=await res.json().catch(()=>({}));
    setMsg(res.ok?"✅ "+d.message:"❌ "+(d.error||"Enroll nahi hua"));
  }
  return <main className="section"><ShopVoice /><div className="wrap">
    <h1 className="center">🌿 Clinic Courses</h1>
    <p className="center muted">Course join karein, roz medicine ki entry apne account mein karein — progress saaf nazar aayega kitne din liye, kitne baaki.</p>
    <div className="med-grid">{courses.map(c=>(
      <article className="card" key={c.id}><h3>{c.name}</h3>
        <p>⏳ {c.duration_days} din ({Math.round(c.duration_days/30)} month)</p>
        <p className="med-price">{c.price>0?`Rs ${c.price.toLocaleString("en-PK")}`:"Price clinic se confirm karein"}</p>
        <p>{c.description}</p>
        {logged?<button className="btn btn-primary full" onClick={()=>{setSel(c);setMsg("");}}>Course Join Karein</button>
        :<Link className="btn btn-primary full" href="/account">Account bana kar join karein</Link>}
      </article>))}</div>
    {courses.length===0&&<p className="center">Abhi courses load ho rahe hain ya koi course active nahi.</p>}
    {sel&&<div className="form-box"><h3>{sel.name} — payment</h3>
      <p className="form-note">Easypaisa/JazzCash: <strong>{CLINIC.payNumber} ({CLINIC.payName})</strong>{sel.price>0?` — Rs ${sel.price.toLocaleString("en-PK")}`:" — price pehle WhatsApp par confirm karein"}. Screenshot upload karein, clinic verify karke course active karega. Counter par bhi fee de sakte hain.</p>
      <div className="slots">{[["easypaisa","Easypaisa"],["jazzcash","JazzCash"],["counter","Counter par"]].map(([v,l])=>(
        <button key={v} type="button" className={"slot"+(method===v?" selected":"")} onClick={()=>setMethod(v)}>{l}</button>))}</div>
      {method!=="counter"&&<label>Payment screenshot<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f)resizeScreenshot(f,setShot);}}/>{shot&&<span className="form-note">✅ Screenshot lag gaya</span>}</label>}
      <button className="btn btn-primary btn-lg full" onClick={enroll}>Enroll Karein</button>
      {msg&&<p className="form-note">{msg}</p>}
    </div>}
  </div></main>;
}
