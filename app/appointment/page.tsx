import Nav from "@/components/Nav";
import AppointmentForm from "@/components/AppointmentForm";
import Footer from "@/components/Footer";
export default function AppointmentPage() {
  return (<><Nav /><main className="section"><div className="container narrow">
    <p className="eyebrow center">Doctor Appointment</p>
    <h1 className="section-title">Apni appointment book karein</h1>
    <p className="section-sub">Date aur time slot select karein — bhara hua slot band nazar aayega. Confirmation WhatsApp par milegi.</p>
    <AppointmentForm />
  </div></main><Footer /></>);
}
