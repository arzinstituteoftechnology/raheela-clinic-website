import Link from "next/link";
import { CLINIC } from "@/lib/seed";
import { LOGO_DATA_URI } from "@/lib/logo";
export default function Nav() {
  return (
    <header className="nav">
      <Link href="/" className="brand"><img className="brand-logo" src={LOGO_DATA_URI} alt="Raheela Clinic Homeopathic logo" width={52} height={52} />
        <span>Raheela<small>HOMEOPATHIC CLINIC · ZAFARWAL</small></span></Link>
      <nav className="nav-links">
        <Link href="/#treatments">Treatments</Link>
        <Link href="/appointment">Appointment</Link>
        <Link href="/shop">Medicine Shop</Link>
        <Link href="/courses">Courses</Link>
        <Link href="/account">My Account</Link>
        <Link href="/#doctor">Doctor</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <div className="nav-cta">
        <a className="nav-phone" href="tel:+923003780560">{CLINIC.phone}</a>
        <Link className="btn btn-primary" href="/appointment">Book Appointment</Link>
      </div>
    </header>
  );
}
