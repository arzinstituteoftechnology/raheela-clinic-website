"use client";
import { useEffect, useState } from "react";
import { CLINIC, TIME_SLOTS } from "@/lib/seed";
import { resizeScreenshot } from "@/lib/screenshot";

const fmtSlot = (s: string) => {
  const h = Number(s.split(":")[0]);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h > 12 ? h - 12 : h;
  return `${h12}:00 ${suffix}`;
};

/** Current date/time in Pakistan (Asia/Karachi), regardless of visitor device timezone. */
function pkNow(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
  const hour = Number(get("hour")) % 24;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: hour * 60 + Number(get("minute")),
  };
}

const fmtDatePk = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export default function AppointmentForm() {
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [booked, setBooked] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [waLink, setWaLink] = useState("");
  const [now, setNow] = useState(pkNow);
  const [payMethod, setPayMethod] = useState("easypaisa");
  const [shot, setShot] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    const t = setInterval(() => setNow(pkNow()), 60_000);
    return () => clearInterval(t);
  }, []);

  const today = now.date;
  const isPastDate = Boolean(date) && date < today;
  const isSunday = date ? new Date(date + "T12:00:00").getDay() === 0 : false;
  const isToday = date === today;
  const slotPassed = (s: string) => {
    if (!isToday) return false;
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m <= now.minutes;
  };
  const allPassed = isToday && TIME_SLOTS.every(slotPassed);

  useEffect(() => {
    if (!date || isPastDate) return;
    setSlot("");
    fetch(`/api/appointments?date=${date}`)
      .then((r) => r.json())
      .then((d) => setBooked(Array.isArray(d.booked) ? d.booked : []))
      .catch(() => setBooked([]));
  }, [date, isPastDate]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || ""), phone: String(fd.get("phone") || ""),
      date, slot, symptoms: String(fd.get("symptoms") || ""), paymentMethod: payMethod, screenshot: shot,
    };
    if (isPastDate) { setMsg("Ye date guzar chuki hai — aaj ya aane wali date select karein."); setStatus("error"); return; }
    if (!slot) { setMsg("Pehle time slot select karein"); setStatus("error"); return; }
    if (slotPassed(slot)) { setMsg("Ye time guzar chuka hai — koi aur slot select karein."); setStatus("error"); return; }
    const wa = `${CLINIC.wa}?text=${encodeURIComponent(
      `Assalam-o-Alaikum! Appointment book karni hai.\nNaam: ${payload.name}\nPhone: ${payload.phone}\nDate: ${fmtDatePk(date)}\nTime: ${fmtSlot(slot)}\nMasla: ${payload.symptoms || "-"}`)}`;
    setWaLink(wa);
    setStatus("sending"); setMsg("");
    try {
      const res = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setToken(data.token || ""); setStatus("done"); return; }
      if (res.status === 503) { window.open(wa, "_blank"); setStatus("done"); setMsg("WhatsApp par booking bhej dein, clinic confirm kar dega."); return; }
      setStatus("error"); setMsg(data.error || "Booking nahi ho saki, WhatsApp par rabta karein.");
    } catch { window.open(wa, "_blank"); setStatus("done"); }
  }

  if (status === "done") return (
    <div className="form-box center">
      <div className="big-icon">✅</div>
      <h3>Appointment request mil gayi!</h3>{token && <p className="token-big">🎟️ Aap ka token: {token}</p>}
      <p>{msg || "Clinic WhatsApp ya call par aap ki appointment confirm karega. Tasdeeq ke liye WhatsApp par bhi bhej dein:"}</p>
      <a className="btn btn-primary btn-lg" href={waLink} target="_blank" rel="noopener">WhatsApp par confirm karein</a>
      <p className="form-note">Cancel ya time change karna ho to appointment se pehle WhatsApp par bata dein: {CLINIC.phone}</p>
      <button className="link-btn" onClick={() => setStatus("idle")}>Doosri appointment book karein</button>
    </div>
  );

  const submitDisabled = status === "sending" || isSunday || isPastDate || !date;

  return (
    <form className="form-box" onSubmit={onSubmit}>
      <h3>📅 Appointment Book Karein</h3>
      <div className="info-box">
        <p><strong>Consultation fee: Rs {CLINIC.fee.toLocaleString("en-PK")}</strong></p><p><strong>Easypaisa / JazzCash:</strong> {CLINIC.payNumber} ({CLINIC.payName}) — fee bhej kar screenshot upload karein, clinic verify karke appointment <strong>Verified</strong> karega. Ya counter par aa kar fee jama karwa dein.</p>
        <p><strong>Booking ke baad:</strong> clinic WhatsApp ya call par aap ki appointment confirm karega.</p>
        <p><strong>Cancel / reschedule:</strong> appointment se pehle WhatsApp par bata dein, hum naya time de dein ge.</p>
      </div>
      <label>Your name<input name="name" required placeholder="e.g. Muhammad Ahmad" /></label>
      <label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" /></label>
      <label>
        Date (din / mahina / saal — dd/mm/yyyy)
        <input type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        {date && !isPastDate && <span className="form-note">Select ki gayi date: {fmtDatePk(date)}</span>}
      </label>
      {isPastDate && <p className="form-note err">Ye date guzar chuki hai — aaj ya aane wali date select karein.</p>}
      {isSunday && !isPastDate && <p className="form-note err">Sunday ko clinic band hota hai — koi aur din select karein.</p>}
      {date && !isSunday && !isPastDate && (
        <div>
          <p className="slot-label">Time slot select karein</p>
          {allPassed && <p className="form-note err">Aaj ke tamam slots guzar chuke hain — kal ya koi aur din select karein.</p>}
          <div className="slots">
            {TIME_SLOTS.map((s) => {
              const taken = booked.includes(s);
              const passed = slotPassed(s);
              const disabled = taken || passed;
              return (
                <button type="button" key={s} disabled={disabled}
                  className={"slot" + (slot === s ? " selected" : "") + (disabled ? " taken" : "")}
                  onClick={() => setSlot(s)}>
                  {fmtSlot(s)}{taken ? " · Booked" : passed ? " · Guzar gaya" : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <label>Apna masla / symptoms<textarea name="symptoms" rows={3} placeholder="e.g. Pait mein acidity aur jalan hai…" /></label>
      <div>
        <p className="slot-label">Fee Rs {CLINIC.fee.toLocaleString("en-PK")} — payment tareeqa</p>
        <div className="slots">
          {[["easypaisa","Easypaisa"],["jazzcash","JazzCash"],["counter","Counter par dunga/dungi"]].map(([v,l]) => (
            <button type="button" key={v} className={"slot"+(payMethod===v?" selected":"")} onClick={()=>setPayMethod(v)}>{l}</button>
          ))}
        </div>
        {payMethod !== "counter" && (
          <label>{CLINIC.payNumber} ({CLINIC.payName}) par Rs {CLINIC.fee.toLocaleString("en-PK")} bhej kar screenshot upload karein
            <input type="file" accept="image/*" required={!shot} onChange={(e)=>{const f=e.target.files?.[0]; if(f) resizeScreenshot(f,setShot);}} />
            {shot && <span className="form-note">✅ Screenshot lag gaya — clinic verify karega, tab appointment Verified hogi.</span>}
          </label>
        )}
        {payMethod === "counter" && <p className="form-note">Clinic aa kar counter par fee jama karwayein, phir token ke hisaab se bari aayegi.</p>}
      </div>
      <button className="btn btn-primary btn-lg full" type="submit" disabled={submitDisabled}>
        {status === "sending" ? "Booking…" : "Book Appointment"}
      </button>
      {status === "error" && <p className="form-note err">{msg}</p>}
      <p className="form-note">🔒 Privacy: aap ka naam, number aur symptoms sirf appointment confirm karne ke liye istemal hote hain — kisi teesri party ko nahi diye jate.</p>
      <p className="form-note">Timings: {CLINIC.timings}</p>
    </form>
  );
}
