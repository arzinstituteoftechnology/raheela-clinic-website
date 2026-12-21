"use client";
import { useCallback, useEffect, useState } from "react";

type Appt = { id: number; name: string; phone: string; date: string; slot: string; symptoms: string | null; status: string;
  fee?: number; payment_method?: string; payment_screenshot?: string | null; payment_status?: string; token?: string; queue_status?: string;
  age?: string | null; disease?: string | null; history?: string | null; old_medicine?: string | null };
type Course = { id:number; name:string; duration_days:number; price:number; description:string|null; active:number };
type Enr = { id:number; patient_name:string; patient_phone:string; course_name:string; duration_days:number; price:number;
  status:string; payment_status:string; payment_method:string; payment_screenshot:string|null; days_taken:number; start_date:string };
type Order = { id: number; name: string; phone: string; address: string; method: string; total: number; status: string; created_at: string };
type Item = { id: number; order_id: number; medicine_name: string; price: number; qty: number };
type Med = { id: number; name: string; category: string; price: number; stock: number; icon: string; desc: string };
type Patient = { name: string; phone: string; appointments: Appt[]; orders: Order[] };

export default function AdminPage() {
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"queue" | "appointments" | "courses" | "enrollments" | "orders" | "medicines" | "patients" | "doctor">("queue");
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [appts, setAppts] = useState<Appt[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [meds, setMeds] = useState<Med[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [dName, setDName] = useState("");
  const [dTitle, setDTitle] = useState("");
  const [dBio, setDBio] = useState("");
  const [dPhoto, setDPhoto] = useState<string | null>(null);
  const [dSaving, setDSaving] = useState(false);
  const [dMsg, setDMsg] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrs, setEnrs] = useState<Enr[]>([]);
  const [today, setToday] = useState("");
  const [fileId, setFileId] = useState<number | null>(null);

  const load = useCallback(async (password: string) => {
    setError("");
    const headers = { "x-admin-password": password };
    const [a, o, m, p, c, en] = await Promise.all([
      fetch("/api/admin/appointments", { headers }).then((r) => r.json()),
      fetch("/api/admin/orders", { headers }).then((r) => r.json()),
      fetch("/api/admin/medicines", { headers }).then((r) => r.json()),
      fetch("/api/admin/patients", { headers }).then((r) => r.json()),
      fetch("/api/admin/courses", { headers }).then((r) => r.json()).catch(() => ({})),
      fetch("/api/admin/enrollments", { headers }).then((r) => r.json()).catch(() => ({})),
    ]);
    if (!a.ok) { setError(a.error || "Error"); setLoggedIn(false); return; }
    setAppts(a.appointments || []); setOrders(o.orders || []); setItems(o.items || []);
    setMeds(m.medicines || []); setPatients(p.patients || []); setCourses(c.courses || []); setEnrs(en.enrollments || []); setToday(a.today || en.today || "");
    setLoggedIn(true);
    sessionStorage.setItem("clinic-admin-pw", password);
    loadDoctor();
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem("clinic-admin-pw");
    if (saved) { setPw(saved); load(saved); }
  }, [load]);

  async function loadDoctor() {
    try {
      const res = await fetch("/api/site-settings");
      const data = await res.json();
      if (data.ok) {
        setDName(data.settings.doctor_name || "");
        setDTitle(data.settings.doctor_title || "");
        setDBio(data.settings.doctor_bio || "");
        setDPhoto(data.settings.doctor_photo || null);
      }
    } catch {}
  }

  function onDoctorPhoto(file: File) {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 600 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      setDPhoto(canvas.toDataURL("image/jpeg", 0.85));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  async function saveDoctor() {
    setDSaving(true);
    setDMsg("");
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": pw },
        body: JSON.stringify({
          doctor_name: dName,
          doctor_title: dTitle,
          doctor_bio: dBio,
          doctor_photo: dPhoto,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save nahi hua");
      setDMsg("✅ Save ho gaya — website par update nazar aayega.");
    } catch (e) {
      setDMsg("❌ " + (e instanceof Error ? e.message : "Error"));
    } finally {
      setDSaving(false);
    }
  }

  const patch = async (url: string, body: object) => {
    await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-password": pw }, body: JSON.stringify(body) });
    load(pw);
  };
  const wa = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, "").replace(/^0/, "92")}`;

  if (!loggedIn) return (
    <main className="admin-wrap">
      <h1>🌿 Raheela Clinic — Admin</h1>
      <form className="form-box" onSubmit={(e) => { e.preventDefault(); load(pw); }}>
        <label>Admin password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" /></label>
        <button className="btn btn-primary btn-lg full" type="submit">Login</button>
        {error && <p className="form-note err">{error}</p>}
      </form>
    </main>
  );

  return (
    <main className="admin-wrap wide">
      <h1>🌿 Raheela Clinic — Admin</h1>
      <div className="chips">
        {(["queue", "appointments", "courses", "enrollments", "orders", "medicines", "patients", "doctor"] as const).map((t) => (
          <button key={t} className={"chip" + (tab === t ? " selected" : "")} onClick={() => setTab(t)}>
            {t === "queue" ? `🎟️ Aaj ki Queue` : t === "appointments" ? `📅 Appointments (${appts.length})` : t === "courses" ? `🌿 Courses (${courses.length})` : t === "enrollments" ? `📚 Enrollments (${enrs.length})` : t === "orders" ? `🛒 Orders (${orders.length})` : t === "medicines" ? `💊 Medicines (${meds.length})` : t === "patients" ? `🧑 Patients (${patients.length})` : `🩺 Doctor / Website`}
          </button>
        ))}
        <button className="chip" onClick={() => load(pw)}>↻ Refresh</button>
      </div>


      {tab === "queue" && (
        <div>
          <form className="form-box" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget);
            const r = await fetch("/api/admin/appointments", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pw },
              body: JSON.stringify({ name: fd.get("name"), phone: fd.get("phone"), slot: fd.get("slot"), age: fd.get("age"), disease: fd.get("disease"), symptoms: fd.get("symptoms") }) });
            const d = await r.json().catch(() => ({})); alert(r.ok ? `✅ Counter booking — Token ${d.token} (fee Rs 1500 cash verified)` : "❌ " + (d.error || "Error"));
            e.currentTarget.reset(); load(pw); }}>
            <h3>🏥 Counter Booking (fee cash Rs 1,500 received)</h3>
            <label>Patient naam<input name="name" required /></label>
            <label>Mobile<input name="phone" required placeholder="03xxxxxxxxx" /></label>
            <label>Umar<input name="age" placeholder="e.g. 35" /></label>
            <label>Bemari / masla<input name="disease" placeholder="e.g. Allergy" /></label>
            <label>Slot<select name="slot">{["09:00","10:00","11:00","12:00","16:00","17:00","18:00","19:00"].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Symptoms<textarea name="symptoms" rows={2} /></label>
            <button className="btn btn-primary full" type="submit">Fee Le Kar Token Dein</button>
          </form>
          <h3>Aaj ({today}) ki queue — token order</h3>
          <div className="admin-list">
            {appts.filter(a => String(a.date).slice(0,10) === today && a.status !== "cancelled").length === 0 && <p>Aaj abhi koi booking nahi.</p>}
            {appts.filter(a => String(a.date).slice(0,10) === today && a.status !== "cancelled").map((a) => (
              <article className="card" key={a.id}>
                <strong>🎟️ {a.token || "-"}</strong> · {a.name} · {a.phone} <span className="badge">{a.queue_status || "waiting"}</span> <span className="badge">{a.payment_status}</span>
                <p>{a.slot} · {a.disease || a.symptoms || ""}</p>
                <div className="row-btns">
                  <button className="btn btn-primary" onClick={() => patch("/api/admin/appointments", { id: a.id, action: "call" })}>📢 Bari Bulayein</button>
                  <button className="btn btn-ghost" onClick={() => patch("/api/admin/appointments", { id: a.id, action: "done" })}>✅ Done</button>
                  <button className="btn btn-ghost" onClick={() => setFileId(fileId === a.id ? null : a.id)}>📁 Patient File</button>
                </div>
                {fileId === a.id && <PatientFile a={a} pw={pw} reload={() => load(pw)} />}
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === "courses" && (
        <div>
          <form className="form-box" onSubmit={async (e) => { e.preventDefault(); const fd = new FormData(e.currentTarget);
            await fetch("/api/admin/courses", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pw },
              body: JSON.stringify({ name: fd.get("name"), durationDays: Number(fd.get("days")), price: Number(fd.get("price")), description: fd.get("desc") }) });
            e.currentTarget.reset(); load(pw); }}>
            <h3>🌿 Naya course add karein</h3>
            <label>Course naam<input name="name" required placeholder="e.g. Allergy Course" /></label>
            <label>Duration (din)<input name="days" type="number" defaultValue={90} required /></label>
            <label>Price (Rs)<input name="price" type="number" defaultValue={0} required /></label>
            <label>Description<textarea name="desc" rows={2} /></label>
            <button className="btn btn-primary full" type="submit">Course Add Karein</button>
          </form>
          <div className="admin-list">{courses.map((c) => (
            <article className="card" key={c.id}><strong>{c.name}</strong> <span className="badge">{c.active ? "Active" : "Band"}</span>
              <p>{c.duration_days} din · Rs {c.price.toLocaleString("en-PK")} · {c.description}</p>
              <div className="row-btns">
                <label>Price <input type="number" defaultValue={c.price} id={`cp-${c.id}`} style={{width:100}} /></label>
                <label>Din <input type="number" defaultValue={c.duration_days} id={`cd-${c.id}`} style={{width:80}} /></label>
                <button className="btn btn-primary" onClick={() => patch("/api/admin/courses", { id: c.id,
                  price: Number((document.getElementById(`cp-${c.id}`) as HTMLInputElement).value),
                  durationDays: Number((document.getElementById(`cd-${c.id}`) as HTMLInputElement).value) })}>Save</button>
                <button className="btn btn-ghost" onClick={() => patch("/api/admin/courses", { id: c.id, active: !c.active })}>{c.active ? "Band karein" : "Active karein"}</button>
                <button className="btn btn-danger" onClick={async () => { if (!confirm("Delete?")) return;
                  await fetch(`/api/admin/courses?id=${c.id}`, { method: "DELETE", headers: { "x-admin-password": pw } }); load(pw); }}>Delete</button>
              </div></article>))}</div>
        </div>
      )}

      {tab === "enrollments" && (
        <div className="admin-list">
          {enrs.length === 0 && <p>Abhi koi enrollment nahi.</p>}
          {enrs.map((e) => (
            <article className="card" key={e.id}>
              <strong>{e.patient_name}</strong> · {e.patient_phone} — {e.course_name}
              <span className="badge">{e.status}</span> <span className="badge">{e.payment_status}</span>
              <p>Rs {e.price.toLocaleString("en-PK")} · {e.payment_method} · Shuru {String(e.start_date).slice(0,10)} · Medicine liye <strong>{e.days_taken}/{e.duration_days} din</strong></p>
              <div className="progress"><div style={{ width: Math.min(100, (Number(e.days_taken)/e.duration_days)*100) + "%" }} /></div>
              {e.payment_screenshot && /* eslint-disable-next-line @next/next/no-img-element */ <img className="shot-thumb" src={e.payment_screenshot} alt="Payment screenshot" />}
              <div className="row-btns">
                {e.payment_status !== "verified" && <button className="btn btn-primary" onClick={() => patch("/api/admin/enrollments", { id: e.id, action: "verify" })}>✅ Payment Verify + Course Active</button>}
                <button className="btn btn-ghost" onClick={() => patch("/api/admin/enrollments", { id: e.id, action: "mark_day", taken: true })}>Aaj medicine entry (staff)</button>
                <button className="btn btn-ghost" onClick={() => patch("/api/admin/enrollments", { id: e.id, action: "complete" })}>Course Complete</button>
                <button className="btn btn-danger" onClick={() => patch("/api/admin/enrollments", { id: e.id, action: "reject" })}>Reject</button>
              </div>
              <form className="row-btns" onSubmit={async (ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget);
                await fetch("/api/admin/enrollments", { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-password": pw },
                  body: JSON.stringify({ action: "record", phone: e.patient_phone, title: fd.get("title"), detail: fd.get("detail") }) });
                ev.currentTarget.reset(); alert("✅ Patient record save ho gaya"); }}>
                <input name="title" required placeholder="Medicine suggestion (e.g. Arsenicum 30)" style={{flex:1}} />
                <input name="detail" placeholder="Detail / hidayat" style={{flex:1}} />
                <button className="btn btn-primary" type="submit">Record Save</button>
              </form>
            </article>
          ))}
        </div>
      )}

      {tab === "appointments" && (
        <div className="admin-list">
          {appts.length === 0 && <p>Abhi koi appointment nahi.</p>}
          {appts.map((a) => (
            <article className="card" key={a.id}>
              <strong>{a.name}</strong> · <a href={wa(a.phone)} target="_blank" rel="noopener">{a.phone}</a>
              <p>🎟️ {a.token || "-"} · 📅 {String(a.date).slice(0, 10)} · ⏰ {a.slot} · <span className="badge">{a.status}</span> <span className="badge">Fee Rs {a.fee ?? 1500} · {a.payment_method} · {a.payment_status}</span></p>
              {a.payment_screenshot && /* eslint-disable-next-line @next/next/no-img-element */ <img className="shot-thumb" src={a.payment_screenshot} alt="Payment screenshot" />}
              {a.symptoms && <p>{a.symptoms}</p>}
              <div className="row-btns">
                {a.payment_status !== "verified" && <button className="btn btn-primary" onClick={() => patch("/api/admin/appointments", { id: a.id, action: "verify_payment" })}>✅ Payment Verify</button>}
                <button className="btn btn-ghost" onClick={() => setFileId(fileId === a.id ? null : a.id)}>📁 Patient File</button>
                <button className="btn btn-primary" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "confirmed" })}>Confirm</button>
                <button className="btn btn-ghost" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "done" })}>Done</button>
                <button className="btn btn-danger" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "cancelled" })}>Cancel</button>
              </div>
              {fileId === a.id && <PatientFile a={a} pw={pw} reload={() => load(pw)} />}
            </article>
          ))}
        </div>
      )}

      {tab === "orders" && (
        <div className="admin-list">
          {orders.length === 0 && <p>Abhi koi order nahi.</p>}
          {orders.map((o) => (
            <article className="card" key={o.id}>
              <strong>#{o.id} {o.name}</strong> · <a href={wa(o.phone)} target="_blank" rel="noopener">{o.phone}</a>
              <p>{o.method === "cod" ? "🚚 COD: " + o.address : "🏥 Clinic pickup"} · <span className="badge">{o.status}</span></p>
              {items.filter((i) => i.order_id === o.id).map((i) => (
                <p key={i.id}>• {i.medicine_name} × {i.qty} = Rs {i.price * i.qty}</p>
              ))}
              <p><strong>Total: Rs {o.total.toLocaleString("en-PK")}</strong></p>
              <div className="row-btns">
                <button className="btn btn-primary" onClick={() => patch("/api/admin/orders", { id: o.id, status: "delivered" })}>Delivered</button>
                <button className="btn btn-danger" onClick={() => patch("/api/admin/orders", { id: o.id, status: "cancelled" })}>Cancel</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "medicines" && (
        <div>
          <form className="form-box" onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            await fetch("/api/admin/medicines", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pw },
              body: JSON.stringify({ name: fd.get("name"), category: fd.get("category"), price: Number(fd.get("price")), stock: Number(fd.get("stock")), icon: fd.get("icon") || "🌿", desc: fd.get("desc") }) });
            e.currentTarget.reset(); load(pw);
          }}>
            <h3>Nayi medicine add karein</h3>
            <label>Name<input name="name" required /></label>
            <label>Category<input name="category" placeholder="e.g. Skin" /></label>
            <label>Price (Rs)<input name="price" type="number" required /></label>
            <label>Stock<input name="stock" type="number" defaultValue={20} /></label>
            <label>Icon (emoji)<input name="icon" placeholder="🌿" /></label>
            <label>Description<input name="desc" /></label>
            <button className="btn btn-primary full" type="submit">Add Medicine</button>
          </form>
          <div className="admin-list">
            {meds.map((m) => (
              <article className="card" key={m.id}>
                <strong>{m.icon} {m.name}</strong> <span className="badge">{m.category}</span>
                <div className="row-btns">
                  <label>Rs <input type="number" defaultValue={m.price} id={`price-${m.id}`} style={{ width: 90 }} /></label>
                  <label>Stock <input type="number" defaultValue={m.stock} id={`stock-${m.id}`} style={{ width: 80 }} /></label>
                  <button className="btn btn-primary" onClick={() => patch("/api/admin/medicines", {
                    id: m.id,
                    price: Number((document.getElementById(`price-${m.id}`) as HTMLInputElement).value),
                    stock: Number((document.getElementById(`stock-${m.id}`) as HTMLInputElement).value),
                  })}>Save</button>
                  <button className="btn btn-danger" onClick={async () => {
                    if (!confirm("Delete kar dein?")) return;
                    await fetch(`/api/admin/medicines?id=${m.id}`, { method: "DELETE", headers: { "x-admin-password": pw } });
                    load(pw);
                  }}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === "patients" && (
        <div className="admin-list">
          {patients.length === 0 && <p>Abhi koi patient record nahi.</p>}
          {patients.map((p) => (
            <article className="card" key={p.phone}>
              <strong>{p.name}</strong> · <a href={wa(p.phone)} target="_blank" rel="noopener">{p.phone}</a>
              <p>📅 {p.appointments.length} appointments · 🛒 {p.orders.length} orders</p>
              {p.appointments.map((a) => <p key={"a" + a.id}>• {String(a.date).slice(0, 10)} {a.slot} — {a.symptoms || "visit"} ({a.status})</p>)}
              {p.orders.map((o) => <p key={"o" + o.id}>• Order #{o.id} — Rs {o.total} ({o.status})</p>)}
            </article>
          ))}
        </div>
      )}

      {tab === "doctor" && (
        <div className="form-box">
          <h3>🩺 Doctor / Website</h3>
          <p className="form-note">Ye maloomat website ke Doctor section mein nazar aati hai.</p>
          {dPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dPhoto} alt="Doctor photo preview" className="admin-photo-preview" />
          ) : (
            <p className="form-note">Abhi photo nahi hai — website par naam ke initials nazar aate hain.</p>
          )}
          <label>Doctor photo upload karein
            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onDoctorPhoto(f); }} />
          </label>
          {dPhoto && (
            <button type="button" className="btn btn-danger" onClick={() => setDPhoto(null)}>Photo remove karein</button>
          )}
          <label>Doctor name<input value={dName} onChange={(e) => setDName(e.target.value)} placeholder="Dr. Raheela" /></label>
          <label>Title<input value={dTitle} onChange={(e) => setDTitle(e.target.value)} placeholder="Homeopathic Physician — Raheela Homeopathic Clinic" /></label>
          <label>Bio<textarea rows={4} value={dBio} onChange={(e) => setDBio(e.target.value)} /></label>
          <button type="button" className="btn btn-primary btn-lg full" disabled={dSaving} onClick={saveDoctor}>
            {dSaving ? "Save ho raha hai…" : "Save Karein"}
          </button>
          {dMsg && <p className="form-note">{dMsg}</p>}
        </div>
      )}
    </main>
  );
}


function PatientFile({ a, pw, reload }: { a: Appt; pw: string; reload: () => void }) {
  const [age, setAge] = useState(a.age || ""); const [disease, setDisease] = useState(a.disease || "");
  const [history, setHistory] = useState(a.history || ""); const [oldMed, setOldMed] = useState(a.old_medicine || "");
  return (
    <div className="form-box print-file">
      <h3>📁 Patient File — Token {a.token || "-"}</h3>
      <p><strong>{a.name}</strong> · {a.phone} · {String(a.date).slice(0,10)} {a.slot} · Fee: {a.payment_status}</p>
      <label>Umar<input value={age} onChange={(e)=>setAge(e.target.value)} /></label>
      <label>Bemari<input value={disease} onChange={(e)=>setDisease(e.target.value)} /></label>
      <label>History<textarea rows={3} value={history} onChange={(e)=>setHistory(e.target.value)} placeholder="Purani bemari, reports…" /></label>
      <label>Purani medicine<textarea rows={2} value={oldMed} onChange={(e)=>setOldMed(e.target.value)} /></label>
      <p>Symptoms: {a.symptoms || "-"}</p>
      <div className="row-btns">
        <button className="btn btn-primary" onClick={async () => {
          await fetch("/api/admin/appointments", { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-password": pw },
            body: JSON.stringify({ id: a.id, action: "file", age, disease, history, oldMedicine: oldMed }) });
          alert("✅ File save ho gayi"); reload(); }}>File Save Karein</button>
        <button className="btn btn-ghost" onClick={() => window.print()}>🖨️ Print File (doctor ke liye)</button>
      </div>
    </div>
  );
}
