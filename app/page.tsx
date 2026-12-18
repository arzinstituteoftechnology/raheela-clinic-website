import Link from "next/link";
import Nav from "@/components/Nav";
import Hero3D from "@/components/Hero3D";
import WelcomeVoice from "@/components/WelcomeVoice";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { CLINIC } from "@/lib/seed";

const treatments = [
  { icon: "🔥", title: "Acidity & Digestion", text: "Tezabiyat, jalan, gas aur hazmay ki kharabi ka homeopathic ilaj." },
  { icon: "🦴", title: "Joint & Body Pain", text: "Joron ka dard, kamar dard aur pathon ki takleef." },
  { icon: "✨", title: "Skin Problems", text: "Khujli, daanay, allergy aur jild ki bemariyan." },
  { icon: "👶", title: "Children Health", text: "Bachon ki sardi, zukam, daant aur hazmay ke masail." },
  { icon: "⚡", title: "Weakness & Fatigue", text: "Kamzori, thakan aur khoon ki kami mein madad." },
  { icon: "🌱", title: "Piles (Bawaseer)", text: "Bawaseer ka baghair operation homeopathic ilaj." },
  { icon: "💇", title: "Hair Fall", text: "Baal girna, khushki aur sar ki jild ke masail." },
  { icon: "🫁", title: "Asthma & Allergy", text: "Dama, saans ki takleef aur mosami allergy." },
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
            Qudrati homeopathic ilaj — baghair side effects. Doctor appointment online book karein
            ya ghar baithe medicine order karein.
          </p>
          <p className="hero-timings">🕐 {CLINIC.timings}</p>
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
        <div className="container doctor-grid">
          <div className="doctor-photo">👩‍⚕️</div>
          <div>
            <p className="eyebrow">Your Doctor</p>
            <h2 className="section-title left">{CLINIC.doctor}</h2>
            <p className="doctor-role">Homeopathic Physician — {CLINIC.name}</p>
            <p>Har mareez ki baat tawajjo se sun kar, us ki mukammal halat samajh kar ilaj tajweez kiya jata hai.
            Homeopathic dawai qudrati ajza se banti hai aur aam tor par side effects se pak hoti hai.</p>
            <div className="stats">
              <div className="stat"><strong>Mon–Sat</strong><span>Clinic open</span></div>
              <div className="stat"><strong>2 Shifts</strong><span>Subah & shaam</span></div>
              <div className="stat"><strong>Online</strong><span>Appointment & medicine</span></div>
            </div>
            <Link className="btn btn-primary btn-lg" href="/appointment">Appointment Book Karein</Link>
          </div>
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
