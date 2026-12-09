import Link from "next/link";
import { Rosette } from "@/components/ornaments/Ornaments";

export const metadata = { title: "Sahifa topilmadi", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="nf">
      <Rosette tone="gold" className="nf-ros" />
      <p className="nf-code">404</p>
      <h1>Sahifa topilmadi</h1>
      <p>Siz qidirgan sahifa mavjud emas yoki boshqa manzilga koʻchirilgan.</p>
      <Link href="/" className="btn btn-teal">
        Bosh sahifaga qaytish
      </Link>
    </main>
  );
}
