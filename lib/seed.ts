export type Medicine = { id: number; name: string; category: string; price: number; stock: number; icon: string; desc: string };
export const SEED_MEDICINES: Medicine[] = [
  { id: 1, name: "Nux Vomica 30", category: "Acidity / Digestion", price: 350, stock: 50, icon: "🌿", desc: "Acidity, gas aur hazmay ke liye" },
  { id: 2, name: "Arnica Montana 30", category: "Joint Pain", price: 380, stock: 40, icon: "💪", desc: "Joron aur pathon ke dard ke liye" },
  { id: 3, name: "Sulphur 30", category: "Skin", price: 320, stock: 45, icon: "✨", desc: "Khujli aur skin problems ke liye" },
  { id: 4, name: "Chamomilla 30", category: "Children", price: 300, stock: 60, icon: "👶", desc: "Bachon ke daant nikalne aur bechaini ke liye" },
  { id: 5, name: "China Officinalis 30", category: "Weakness", price: 360, stock: 35, icon: "⚡", desc: "Kamzori aur thakan ke liye" },
  { id: 6, name: "Aesculus 30", category: "Piles", price: 400, stock: 30, icon: "🌱", desc: "Bawaseer (piles) ke liye" },
  { id: 7, name: "Wiesbaden 30", category: "Hair Fall", price: 450, stock: 25, icon: "💇", desc: "Baal girne ke liye" },
  { id: 8, name: "Arsenicum Album 30", category: "Asthma / Allergy", price: 370, stock: 38, icon: "🌬️", desc: "Dama aur allergy ke liye" },
  { id: 9, name: "Bryonia Alba 30", category: "Joint Pain", price: 340, stock: 42, icon: "🦴", desc: "Harkat se barhne wale dard ke liye" },
  { id: 10, name: "Pulsatilla 30", category: "Children", price: 310, stock: 55, icon: "🌸", desc: "Bachon ki sardi/zukam ke liye" },
  { id: 11, name: "Lycopodium 30", category: "Acidity / Digestion", price: 390, stock: 33, icon: "🍃", desc: "Pait phoolna aur gas ke liye" },
  { id: 12, name: "Calendula Q", category: "Skin", price: 500, stock: 28, icon: "🌼", desc: "Zakham aur jild ki dekh bhal ke liye" },
];
export const TIME_SLOTS = ["09:00","10:00","11:00","12:00","16:00","17:00","18:00","19:00"];
export const CLINIC = {
  name: "Raheela Homeopathic Clinic",
  doctor: "Dr. Raheela",
  phone: "0300 3780560",
  wa: "https://wa.me/923003780560",
  address: "Purana Chawinda Road, near Eliya Gym, Zafarwal, District Narowal, Punjab",
  fee: 1500,
  payNumber: "03003780560",
  payName: "Raheela Shahid",
  timings: "Mon–Sat: 9 AM–1 PM & 4 PM–8 PM · Sunday closed",
};
