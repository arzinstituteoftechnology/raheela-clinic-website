"use client";
import { useEffect, useMemo, useState } from "react";
import { CLINIC, SEED_MEDICINES, type Medicine } from "@/lib/seed";

type CartItem = { med: Medicine; qty: number };

export default function Shop() {
  const [meds, setMeds] = useState<Medicine[]>(SEED_MEDICINES);
  const [cart, setCart] = useState<Map<number, CartItem>>(new Map());
  const [cat, setCat] = useState("All");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [waLink, setWaLink] = useState("");

  useEffect(() => {
    fetch("/api/medicines").then((r) => r.json())
      .then((d) => { if (Array.isArray(d.medicines) && d.medicines.length) setMeds(d.medicines); })
      .catch(() => undefined);
  }, []);

  const cats = useMemo(() => ["All", ...new Set(meds.map((m) => m.category))], [meds]);
  const shown = cat === "All" ? meds : meds.filter((m) => m.category === cat);
  const items = [...cart.values()];
  const total = items.reduce((s, i) => s + i.med.price * i.qty, 0);

  const setQty = (med: Medicine, qty: number) => setCart((prev) => {
    const next = new Map(prev);
    if (qty <= 0) next.delete(med.id); else next.set(med.id, { med, qty });
    return next;
  });

  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || ""), phone: String(fd.get("phone") || ""),
      address: String(fd.get("address") || ""), method: String(fd.get("method") || "cod"),
      items: items.map((i) => ({ name: i.med.name, price: i.med.price, qty: i.qty })),
    };
    const lines = items.map((i) => `• ${i.med.name} x${i.qty} = Rs ${i.med.price * i.qty}`).join("\n");
    const wa = `${CLINIC.wa}?text=${encodeURIComponent(
      `Assalam-o-Alaikum! Medicine order karna hai.\nNaam: ${payload.name}\nPhone: ${payload.phone}\n${payload.method === "cod" ? "Address: " + payload.address : "Clinic se pickup"}\n${lines}\nTotal: Rs ${total}`)}`;
    setWaLink(wa); setStatus("sending"); setMsg("");
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setStatus("done"); setCart(new Map()); return; }
      if (res.status === 503) { window.open(wa, "_blank"); setStatus("done"); setMsg("WhatsApp par order bhej dein."); return; }
      setStatus("error"); setMsg(data.error || "Order nahi ho saka");
    } catch { window.open(wa, "_blank"); setStatus("done"); }
  }

  if (status === "done") return (
    <div className="form-box center">
      <div className="big-icon">✅</div><h3>Order mil gaya!</h3>
      <p>{msg || "Clinic WhatsApp par confirm karega. Tasdeeq ke liye:"}</p>
      <a className="btn btn-primary btn-lg" href={waLink} target="_blank" rel="noopener">WhatsApp par confirm karein</a>
      <button className="link-btn" onClick={() => setStatus("idle")}>Aur medicine order karein</button>
    </div>
  );

  return (
    <div>
      <div className="chips">
        {cats.map((c) => <button key={c} className={"chip" + (cat === c ? " selected" : "")} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="med-grid">
        {shown.map((m) => {
          const inCart = cart.get(m.id)?.qty ?? 0;
          return (
            <article className="card med-card" key={m.id}>
              <div className="med-icon">{m.icon}</div>
              <h3>{m.name}</h3>
              <p className="med-cat">{m.category}</p>
              <p>{m.desc}</p>
              <p className="med-price">Rs {m.price.toLocaleString("en-PK")}</p>
              {m.stock <= 0 ? <p className="form-note err">Out of stock</p> : inCart === 0 ? (
                <button className="btn btn-primary" onClick={() => setQty(m, 1)}>Cart mein dalain</button>
              ) : (
                <div className="qty-row">
                  <button onClick={() => setQty(m, inCart - 1)}>−</button>
                  <strong>{inCart}</strong>
                  <button onClick={() => setQty(m, inCart + 1)}>+</button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {items.length > 0 && (
        <form className="form-box cart-box" onSubmit={checkout}>
          <h3>🛒 Aap ka Order</h3>
          {items.map((i) => (
            <div className="cart-line" key={i.med.id}>
              <span>{i.med.icon} {i.med.name} × {i.qty}</span>
              <strong>Rs {(i.med.price * i.qty).toLocaleString("en-PK")}</strong>
            </div>
          ))}
          <div className="cart-line total"><span>Total</span><strong>Rs {total.toLocaleString("en-PK")}</strong></div>
          <label>Your name<input name="name" required placeholder="e.g. Muhammad Ahmad" /></label>
          <label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" /></label>
          <label>Delivery method
            <select name="method" defaultValue="cod">
              <option value="cod">Cash on Delivery (ghar par)</option>
              <option value="pickup">Clinic se pickup</option>
            </select>
          </label>
          <label>Address (COD ke liye)<textarea name="address" rows={2} placeholder="Ghar ka mukammal address…" /></label>
          <button className="btn btn-primary btn-lg full" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Order ho raha hai…" : `Order Karein — Rs ${total.toLocaleString("en-PK")}`}
          </button>
          {status === "error" && <p className="form-note err">{msg}</p>}
        </form>
      )}
    </div>
  );
}
