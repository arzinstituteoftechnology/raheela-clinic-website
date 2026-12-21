import Link from "next/link";
import { CLINIC } from "@/lib/seed";
import { LOGO_DATA_URI } from "@/lib/logo";
export default function Footer() {
  return (
    <>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div><p className="footer-brand"><img className="footer-logo" src={LOGO_DATA_URI} alt="Raheela Clinic Homeopathic logo" width={64} height={64} /> {CLINIC.name}</p>
            <p>Homeopathic ilaj, doctor appointment aur medicine — Zafarwal & Narowal.</p></div>
          <div><p className="footer-head">Quick Links</p><ul>
            <li><Link href="/appointment">Book Appointment</Link></li>
            <li><Link href="/shop">Medicine Shop</Link></li>
            <li><Link href="/#treatments">Treatments</Link></li>
            <li><Link href="/admin">Admin Login</Link></li></ul></div>
          <div><p className="footer-head">Contact</p><ul>
            <li>{CLINIC.address}</li>
            <li><a href="tel:+923003780560">{CLINIC.phone}</a></li>
            <li>{CLINIC.timings}</li></ul></div>
        </div>
        <div className="container footer-disclaimer">
          <p>⚠️ <strong>Medical disclaimer:</strong> is website ki maloomat sirf aam rehnumai ke liye hai aur doctor ke
          mashwaray ka badal nahi. Har mareez ki halat mukhtalif hoti hai — dawai doctor ki hidayat ke mutabiq
          istemal karein. Emergency ki surat mein qareebi hospital se foran rabta karein.</p>
        </div>
        <div className="container footer-bottom"><p>© {new Date().getFullYear()} {CLINIC.name}, Zafarwal. All rights reserved.</p></div>
      </footer>
      <a className="wa-float" href={CLINIC.wa} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.4 7.1L4.6 29l7.2-1.9c1.3.7 2.7 1 4.2 1 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm5.9 16.9c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.5-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.1.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>
      </a>
    </>
  );
}
