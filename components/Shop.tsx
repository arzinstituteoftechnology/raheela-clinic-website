"use client";
import { useEffect, useMemo, useState } from "react";
import { CLINIC, SEED_MEDICINES, type Medicine } from "@/lib/seed";

type CartItem = { med: Medicine; qty: number };

/** Potency is part of the medicine name (e.g. "Nux Vomica 30", "Calendula Q"). */
const potencyOf = (name: string) => {
  const m = name.match(/\b(\d+|Q|CM|M|C|X)\s*$/i);
  return m ? m[1].toUpperCase() : "Doctor ki hidayat ke mutabiq";
};

const stockLabel = (stock: number) =>
  stock <= 0 ? "Out of stock" : stock <= 5 ? `Stock kam hai (${stock} bache hain)` : "Stock mein hai";

function MedIcon() {
  return (
    <svg className="med-icon-svg" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <rect x="6" y="16" width="36" height="16" rx="8" transform="rotate(-35 24 24)" fill="#bbf7d0" stroke="#15803d" strokeWidth="2.5" />
      <path d="M24 10v28" stroke="#15803d" strokeWidth="2.5" transform="rotate(-35 24 24)" />
      <path d="M34 6c4 1 6 4 6 8-4-1-6-4-6-8z" fill="#22c55e" />
    </svg>
  );
}

export default function Shop() {
  const [meds, setMeds] = useState<Medicine[]>(SEED_MEDICINES);
  const [cart, setCart] = useState<Map<number, CartItem>>(new Map());
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [openDetail, setOpenDetail] = useState<number | null>(null);
  const [method, setMethod] = useState<"cod" | "pickup">("cod");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [waLink, setWaLink] = useState("");

  useEffect(() => {
    fetch("/api/medicines").then((r) => r.json())
      .then((d) => { if (Array.isArray(d.medicines) && d.medicines.length) setMeds(d.medicines); })
      .catch(() => undefined);
  }, []);

  const cats = useMemo(() => ["All", ...new Set(meds.map((m) => m.category))], [meds]);
  const q = query.trim().toLowerCase();
  const shown = meds.filter((m) =>
    (cat === "All" || m.category === cat) &&
    (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q)),
  );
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
      address: String(fd.get("address") || "").trim(), method,
      items: items.map((i) => ({ name: i.med.name, price: i.med.price, qty: i.qty })),
    };
    if (method === "cod" && !payload.address) {
      setStatus("error");
      setMsg("Cash on Delivery ke liye mukammal address lazmi hai.");
      return;
    }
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
      <p>{msg || "Clinic WhatsApp par order, delivery fee aur time confirm karega. Tasdeeq ke liye:"}</p>
      <a className="btn btn-primary btn-lg" href={waLink} target="_blank" rel="noopener">WhatsApp par confirm karein</a>
      <button className="link-btn" onClick={() => setStatus("idle")}>Aur medicine order karein</button>
    </div>
  );

  return (
    <div>
      <div className="info-box shop-note">
        <p><strong>Delivery:</strong> Zafarwal &amp; Narowal area mein Cash on Delivery. Delivery fee aur delivery time order confirmation par WhatsApp se confirm hoga — {CLINIC.phone}</p>
        <p><strong>Pickup:</strong> clinic se bhi le sakte hain ({CLINIC.timings}).</p>
      </div>
      <label className="search-box">
        <span className="sr-only">Medicine search karein</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍 Medicine search karein — naam ya masla likhein…" />
      </label>
      <div className="chips">
        {cats.map((c) => <button key={c} className={"chip" + (cat === c ? " selected" : "")} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      {shown.length === 0 && (
        <p className="form-note center-note">Koi medicine nahi mili. Naam dobara check karein ya WhatsApp par pooch lein: {CLINIC.phone}</p>
      )}
      <div className="med-grid">
        {shown.map((m) => {
          const inCart = cart.get(m.id)?.qty ?? 0;
          const open = openDetail === m.id;
          return (
            <article className="card med-card" key={m.id}>
              <MedIcon />
              <h3>{m.name}</h3>
              <p className="med-cat">{m.category}</p>
              <p>{m.desc}</p>
              <p className="med-price">Rs {m.price.toLocaleString("en-PK")}</p>
              <p className={"stock-note" + (m.stock <= 0 ? " err" : "")}>{stockLabel(m.stock)}</p>
              <button type="button" className="link-btn detail-btn" aria-expanded={open}
                onClick={() => setOpenDetail(open ? null : m.id)}>
                {open ? "Detail band karein ▲" : "Detail dekhein ▼"}
              </button>
              {open && (
                <div className="med-detail">
                  <p><strong>Potency:</strong> {potencyOf(m.name)}</p>
                  <p><strong>Pack:</strong> clinic pack — pack size WhatsApp par confirm karein</p>
                  <p><strong>Category:</strong> {m.category}</p>
                  <p><strong>Stock:</strong> {stockLabel(m.stock)}</p>
                  <p><strong>Istamal:</strong> {m.desc}. Dawai doctor ki hidayat ke mutabiq istemal karein; dose mareez ki halat par munhasir hai.</p>
                </div>
              )}
              {m.stock <= 0 ? <p className="form-note err">Out of stock — WhatsApp par pooch lein kab aayegi</p> : inCart === 0 ? (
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
      <p className="disclaimer">
        ⚠️ Medical disclaimer: ye maloomat sirf aam rehnumai ke liye hai, doctor ke mashwaray ka badal nahi.
        Har mareez ki halat mukhtalif hoti hai — dawai shuru karne se pehle doctor se mashwara karein.
        Agar takleef zyada ho ya emergency ho to qareebi hospital se foran rabta karein.
      </p>
      {items.length > 0 && (
        <form className="form-box cart-box" onSubmit={checkout}>
          <h3>🛒 Aap ka Order</h3>
          {items.map((i) => (
            <div className="cart-line" key={i.med.id}>
              <span>{i.med.name} × {i.qty}</span>
              <strong>Rs {(i.med.price * i.qty).toLocaleString("en-PK")}</strong>
            </div>
          ))}
          <div className="cart-line total"><span>Total (delivery fee alag, WhatsApp par confirm)</span><strong>Rs {total.toLocaleString("en-PK")}</strong></div>
          <label>Your name<input name="name" required placeholder="e.g. Muhammad Ahmad" /></label>
          <label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" /></label>
          <label>Delivery method
            <select name="method" value={method} onChange={(e) => setMethod(e.target.value as "cod" | "pickup")}>
              <option value="cod">Cash on Delivery (ghar par)</option>
              <option value="pickup">Clinic se pickup</option>
            </select>
          </label>
          <label>
            Address{method === "cod" ? " (COD ke liye lazmi *)" : " (pickup ke liye zaroori nahi)"}
            <textarea name="address" rows={2} required={method === "cod"}
              placeholder="Ghar ka mukammal address — mohalla, shehar…" />
          </label>
          <div className="info-box">
            <p><strong>Delivery area:</strong> Zafarwal &amp; Narowal. <strong>Delivery fee aur time</strong> order confirmation par WhatsApp se confirm hoga.</p>
            <p><strong>Pickup:</strong> {CLINIC.address} ({CLINIC.timings})</p>
          </div>
          <button className="btn btn-primary btn-lg full" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Order ho raha hai…" : `Order Karein — Rs ${total.toLocaleString("en-PK")}`}
          </button>
          {status === "error" && <p className="form-note err">{msg}</p>}
          <p className="form-note">🔒 Privacy: aap ka naam, number aur address sirf order deliver/confirm karne ke liye istemal hote hain — kisi teesri party ko nahi diye jate.</p>
        </form>
      )}
    </div>
  );
}
