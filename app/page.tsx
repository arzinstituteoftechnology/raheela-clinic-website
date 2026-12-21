import Link from "next/link";
import Nav from "@/components/Nav";
import Hero3D from "@/components/Hero3D";
import WelcomeVoice from "@/components/WelcomeVoice";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import DoctorCard from "@/components/DoctorCard";
import { CLINIC } from "@/lib/seed";

const iconProps = {
  viewBox: "0 0 48 48", width: 40, height: 40, fill: "none",
  stroke: "#15803d", strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const treatments = [
  { icon: (<svg {...iconProps}><path d="M24 6c3 7 10 11 10 20a10 10 0 1 1-20 0c0-9 7-13 10-20z" fill="#fed7aa" /></svg>), title: "Acidity & Digestion", text: "Tezabiyat, jalan, gas aur hazmay ki kharabi ke liye homeopathic ilaj ki sahulat." },
  { icon: (<svg {...iconProps}><circle cx="15" cy="15" r="6" fill="#dcfce7" /><circle cx="33" cy="33" r="6" fill="#dcfce7" /><path d="M19 19l10 10" /></svg>), title: "Joint & Body Pain", text: "Joron ka dard, kamar dard aur pathon ki takleef." },
  { icon: (<svg {...iconProps}><path d="M24 5l3.5 10L38 18l-10.5 3L24 31l-3.5-10L10 18l10.5-3z" fill="#fef9c3" /><path d="M38 32l1.5 4L44 38l-4.5 2L38 44l-1.5-4L32 38l4.5-2z" fill="#fef9c3" /></svg>), title: "Skin Problems", text: "Khujli, daanay, allergy aur jild ki bemariyan." },
  { icon: (<svg {...iconProps}><circle cx="24" cy="20" r="10" fill="#ffe4e6" /><path d="M18 38c2-3 10-3 12 0M20 19h.01M28 19h.01M21 25c2 2 4 2 6 0" /></svg>), title: "Children Health", text: "Bachon ki sardi, zukam, daant aur hazmay ke masail." },
  { icon: (<svg {...iconProps}><path d="M27 4L12 27h9l-3 17L34 20h-10z" fill="#fef08a" /></svg>), title: "Weakness & Fatigue", text: "Kamzori, thakan aur khoon ki kami mein madad." },
  { icon: (<svg {...iconProps}><path d="M24 42V24M24 24C24 15 18 9 9 8c0 10 6 16 15 16zM24 20c0-8 5-13 13-14 0 9-5 14-13 14z" fill="#bbf7d0" /></svg>), title: "Piles (Bawaseer)", text: "Bawaseer ke liye homeopathic ilaj ki sahulat — har case doctor check karke mashwara deta hai." },
  { icon: (<svg {...iconProps}><circle cx="24" cy="17" r="9" fill="#e0e7ff" /><path d="M15 15c-2 10 0 18 4 25M24 8c-3 11-3 22 0 34M33 15c2 10 0 18-4 25" /></svg>), title: "Hair Fall", text: "Baal girna, khushki aur sar ki jild ke masail." },
  { icon: (<svg {...iconProps}><path d="M24 6v12M24 18c-7 0-12 6-13 14-.5 5 2 8 6 8 4 0 7-3 7-8V18zM24 18c7 0 12 6 13 14 .5 5-2 8-6 8-4 0-7-3-7-8V18z" fill="#dbeafe" /></svg>), title: "Asthma & Allergy", text: "Dama, saans ki takleef aur mosami allergy." },
];

const reviews = [
  { name: "Muhammad Aslam — Zafarwal", text: "Acidity ka saalon purana masla tha, yahan ke ilaj se bohat behtari aayi. Doctor sahiba bohat tawajjo se sunti hain.", stars: "★★★★★" },
  { name: "Fatima Bibi — Narowal", text: "Beti ki skin allergy theek ho gayi. Medicine bhi munasib rate par mil jati hai.", stars: "★★★★★" },
  { name: "Haji Ramzan — Chawinda", text: "Joron ke dard mein bohat farq para. Appointment WhatsApp par asani se ho jati hai.", stars: "★★★★☆" },
];

export default function Home() {
  return (
    <>
      <Nav />
      <WelcomeVoice />
      <ScrollReveal />
      <section className="hero">
        <Hero3D />
        <div className="container hero-content">
          <p className="eyebrow">Zafarwal · District Narowal</p>
          <h1 className="hero-title">Raheela <span className="grad">Homeopathic</span> Clinic</h1>
          <p className="hero-sub">
            Qudrati homeopathic ilaj, har mareez ki halat ke mutabiq. Doctor appointment online book karein
            ya ghar baithe medicine order karein.
          </p>
          <p className="hero-timings">🕐 {CLINIC.timings}</p>
          <div className="stats hero-stats">
            <div className="stat"><strong>25+ Saal</strong><span>Tajurba</span></div>
            <div className="stat"><strong>10,000+</strong><span>Mareez</span></div>
            <div className="stat"><strong>Zafarwal</strong><span>District Narowal</span></div>
          </div>
          <div className="hero-cta">
            <Link className="btn btn-primary btn-lg" href="/appointment">📅 Book Appointment</Link>
            <Link className="btn btn-ghost btn-lg" href="/shop">💊 Order Medicine</Link>
            <a className="btn btn-wa btn-lg" href={CLINIC.wa} target="_blank" rel="noopener">WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section" id="treatments">
        <div className="container">
          <p className="eyebrow center">Treatments</p>
          <h2 className="section-title">Kin bemariyon ka ilaj hota hai?</h2>
          <p className="section-sub">Har mareez ko us ki halat ke mutabiq alag dawai di jati hai.</p>
          <div className="grid">
            {treatments.map((t) => (
              <article className="card" key={t.title}>
                <div className="card-icon">{t.icon}</div>
                <h3>{t.title}</h3><p>{t.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="doctor">
        <div className="container">
          <DoctorCard />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="eyebrow center">Patient Reviews</p>
          <h2 className="section-title">Mareez kya kehte hain</h2>
          <div className="grid grid-3">
            {reviews.map((r) => (
              <article className="card review-card" key={r.name}>
                <p className="stars">{r.stars}</p><p>“{r.text}”</p><strong>{r.name}</strong>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="contact">
        <div className="container">
          <p className="eyebrow center">Visit Us</p>
          <h2 className="section-title">Clinic par tashreef layein</h2>
          <div className="contact-grid">
            <div className="card">
              <h3>📍 Address</h3><p>{CLINIC.address}</p>
              <h3>📞 Call / WhatsApp</h3><p><a href="tel:+923003780560">{CLINIC.phone}</a></p>
              <h3>🕐 Timings</h3><p>{CLINIC.timings}</p>
              <div className="hero-cta">
                <Link className="btn btn-primary" href="/appointment">Book Appointment</Link>
                <a className="btn btn-wa" href={CLINIC.wa} target="_blank" rel="noopener">WhatsApp</a>
                <a className="btn btn-ghost" href="https://www.google.com/maps/dir/?api=1&destination=32.343086,74.894666" target="_blank" rel="noopener">🧭 Directions — Rasta Dekhein</a>
              </div>
            </div>
            <div className="map-wrap">
              <iframe title="Raheela Homeopathic Clinic location — Zafarwal"
                src="https://www.google.com/maps?q=32.343086,74.894666&z=16&output=embed"
                loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
