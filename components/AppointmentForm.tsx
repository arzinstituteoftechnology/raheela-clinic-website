"use client";
import { useEffect, useState } from "react";
import { CLINIC, TIME_SLOTS } from "@/lib/seed";

const fmtSlot = (s: string) => {
  const h = Number(s.split(":")[0]);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h > 12 ? h - 12 : h;
  return `${h12}:00 ${suffix}`;
};

export default function AppointmentForm() {
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [booked, setBooked] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [waLink, setWaLink] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const isSunday = date ? new Date(date + "T12:00:00").getDay() === 0 : false;

  useEffect(() => {
    if (!date) return;
    setSlot("");
    fetch(`/api/appointments?date=${date}`)
      .then((r) => r.json())
      .then((d) => setBooked(Array.isArray(d.booked) ? d.booked : []))
      .catch(() => setBooked([]));
  }, [date]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || ""), phone: String(fd.get("phone") || ""),
      date, slot, symptoms: String(fd.get("symptoms") || ""),
    };
    if (!slot) { setMsg("Pehle time slot select karein"); setStatus("error"); return; }
    const wa = `${CLINIC.wa}?text=${encodeURIComponent(
      `Assalam-o-Alaikum! Appointment book karni hai.\nNaam: ${payload.name}\nPhone: ${payload.phone}\nDate: ${date}\nTime: ${fmtSlot(slot)}\nMasla: ${payload.symptoms || "-"}`)}`;
    setWaLink(wa);
    setStatus("sending"); setMsg("");
    try {
      const res = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setStatus("done"); return; }
      if (res.status === 503) { window.open(wa, "_blank"); setStatus("done"); setMsg("WhatsApp par booking bhej dein, clinic confirm kar dega."); return; }
      setStatus("error"); setMsg(data.error || "Booking nahi ho saki, WhatsApp par rabta karein.");
    } catch { window.open(wa, "_blank"); setStatus("done"); }
  }

  if (status === "done") return (
    <div className="form-box center">
      <div className="big-icon">✅</div>
      <h3>Appointment request mil gayi!</h3>
      <p>{msg || "Clinic jald confirm karega. Tasdeeq ke liye WhatsApp par bhi bhej dein:"}</p>
      <a className="btn btn-primary btn-lg" href={waLink} target="_blank" rel="noopener">WhatsApp par confirm karein</a>
      <button className="link-btn" onClick={() => setStatus("idle")}>Doosri appointment book karein</button>
    </div>
  );

  return (
    <form className="form-box" onSubmit={onSubmit}>
      <h3>📅 Appointment Book Karein</h3>
      <label>Your name<input name="name" required placeholder="e.g. Muhammad Ahmad" /></label>
      <label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" /></label>
      <label>Date<input type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      {isSunday && <p className="form-note err">Sunday ko clinic band hota hai — koi aur din select karein.</p>}
      {date && !isSunday && (
        <div>
          <p className="slot-label">Time slot select karein</p>
          <div className="slots">
            {TIME_SLOTS.map((s) => {
              const taken = booked.includes(s);
              return (
                <button type="button" key={s} disabled={taken}
                  className={"slot" + (slot === s ? " selected" : "") + (taken ? " taken" : "")}
                  onClick={() => setSlot(s)}>
                  {fmtSlot(s)}{taken ? " · Booked" : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <label>Apna masla / symptoms<textarea name="symptoms" rows={3} placeholder="e.g. Pait mein acidity aur jalan hai…" /></label>
      <button className="btn btn-primary btn-lg full" type="submit" disabled={status === "sending" || isSunday}>
        {status === "sending" ? "Booking…" : "Book Appointment"}
      </button>
      {status === "error" && <p className="form-note err">{msg}</p>}
      <p className="form-note">Timings: {CLINIC.timings}</p>
    </form>
  );
}
