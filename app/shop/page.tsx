import Nav from "@/components/Nav";
import Shop from "@/components/Shop";
import Footer from "@/components/Footer";
export default function ShopPage() {
  return (<><Nav /><main className="section"><div className="container">
    <p className="eyebrow center">Medicine Shop</p>
    <h1 className="section-title">Homeopathic Medicine Order Karein</h1>
    <p className="section-sub">Cash on Delivery ya clinic se pickup. Order par WhatsApp confirmation milegi.</p>
    <Shop />
  </div></main><Footer /></>);
}
