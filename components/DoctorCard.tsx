"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DOCTOR_DEFAULTS, type DoctorSettings } from "@/lib/doctor";

export default function DoctorCard() {
  const [s, setS] = useState<DoctorSettings>(DOCTOR_DEFAULTS);

  useEffect(() => {
    fetch("/api/site-settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.settings) setS({ ...DOCTOR_DEFAULTS, ...d.settings });
      })
      .catch(() => {});
  }, []);

  const initials =
    s.doctor_name
      .replace(/^Dr\.?\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "R";

  return (
    <div className="doctor-grid">
      <div className="doctor-photo-wrap">
        {s.doctor_photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="doctor-photo-img" src={s.doctor_photo} alt={s.doctor_name} />
        ) : (
          <div className="doctor-photo" aria-hidden="true">{initials}</div>
        )}
      </div>
      <div>
        <p className="eyebrow">Your Doctor</p>
        <h2 className="section-title left">{s.doctor_name}</h2>
        <p className="doctor-role">{s.doctor_title}</p>
        <p>{s.doctor_bio}</p>
        <div className="stats">
          <div className="stat"><strong>25+ Saal</strong><span>Tajurba</span></div>
          <div className="stat"><strong>10,000+</strong><span>Mareez</span></div>
          <div className="stat"><strong>Mon–Sat</strong><span>Clinic open</span></div>
          <div className="stat"><strong>2 Shifts</strong><span>Subah &amp; shaam</span></div>
          <div className="stat"><strong>Online</strong><span>Appointment &amp; medicine</span></div>
        </div>
        <Link className="btn btn-primary btn-lg" href="/appointment">Appointment Book Karein</Link>
      </div>
    </div>
  );
}
