"use client";
import { useCallback, useEffect, useState } from "react";

type Appt = { id: number; name: string; phone: string; date: string; slot: string; symptoms: string | null; status: string };
type Order = { id: number; name: string; phone: string; address: string; method: string; total: number; status: string; created_at: string };
type Item = { id: number; order_id: number; medicine_name: string; price: number; qty: number };
type Med = { id: number; name: string; category: string; price: number; stock: number; icon: string; desc: string };
type Patient = { name: string; phone: string; appointments: Appt[]; orders: Order[] };

export default function AdminPage() {
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"appointments" | "orders" | "medicines" | "patients" | "doctor">("appointments");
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

  const load = useCallback(async (password: string) => {
    setError("");
    const headers = { "x-admin-password": password };
    const [a, o, m, p] = await Promise.all([
      fetch("/api/admin/appointments", { headers }).then((r) => r.json()),
      fetch("/api/admin/orders", { headers }).then((r) => r.json()),
      fetch("/api/admin/medicines", { headers }).then((r) => r.json()),
      fetch("/api/admin/patients", { headers }).then((r) => r.json()),
    ]);
    if (!a.ok) { setError(a.error || "Error"); setLoggedIn(false); return; }
    setAppts(a.appointments || []); setOrders(o.orders || []); setItems(o.items || []);
    setMeds(m.medicines || []); setPatients(p.patients || []);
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
        {(["appointments", "orders", "medicines", "patients", "doctor"] as const).map((t) => (
          <button key={t} className={"chip" + (tab === t ? " selected" : "")} onClick={() => setTab(t)}>
            {t === "appointments" ? `📅 Appointments (${appts.length})` : t === "orders" ? `🛒 Orders (${orders.length})` : t === "medicines" ? `💊 Medicines (${meds.length})` : t === "patients" ? `🧑 Patients (${patients.length})` : `🩺 Doctor / Website`}
          </button>
        ))}
        <button className="chip" onClick={() => load(pw)}>↻ Refresh</button>
      </div>

      {tab === "appointments" && (
        <div className="admin-list">
          {appts.length === 0 && <p>Abhi koi appointment nahi.</p>}
          {appts.map((a) => (
            <article className="card" key={a.id}>
              <strong>{a.name}</strong> · <a href={wa(a.phone)} target="_blank" rel="noopener">{a.phone}</a>
              <p>📅 {String(a.date).slice(0, 10)} · ⏰ {a.slot} · <span className="badge">{a.status}</span></p>
              {a.symptoms && <p>{a.symptoms}</p>}
              <div className="row-btns">
                <button className="btn btn-primary" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "confirmed" })}>Confirm</button>
                <button className="btn btn-ghost" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "done" })}>Done</button>
                <button className="btn btn-danger" onClick={() => patch("/api/admin/appointments", { id: a.id, status: "cancelled" })}>Cancel</button>
              </div>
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
