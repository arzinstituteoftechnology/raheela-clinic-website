import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Raheela Homeopathic Clinic Zafarwal | Doctor Appointment & Medicine",
  description: "Raheela Homeopathic Clinic, Purana Chawinda Road Zafarwal. Book doctor appointment online, order homeopathic medicine. Acidity, joint pain, skin, children, weakness, piles, hair fall, asthma treatment.",
  keywords: ["homeopathic clinic Zafarwal", "homeopathic doctor Narowal", "Raheela clinic", "homeopathic medicine online Pakistan"],
  icons: { icon: "/logo.png" },
  openGraph: { title: "Raheela Homeopathic Clinic — Zafarwal", description: "Book appointment & order homeopathic medicine online.", type: "website" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "Raheela Homeopathic Clinic",
  telephone: "+923003780560",
  address: { "@type": "PostalAddress", streetAddress: "Purana Chawinda Road, near Eliya Gym", addressLocality: "Zafarwal", addressRegion: "Punjab", addressCountry: "PK" },
  geo: { "@type": "GeoCoordinates", latitude: 32.343086, longitude: 74.894666 },
  openingHours: ["Mo-Sa 09:00-13:00", "Mo-Sa 16:00-20:00"],
  medicalSpecialty: "Homeopathic",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
