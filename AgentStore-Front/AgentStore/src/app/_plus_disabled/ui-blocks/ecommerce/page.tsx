import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CategoryDetail } from "@/components/ui-blocks/CategoryDetail";

export default function EcommercePage() {
  return (
    <>
      <Navbar />
      <CategoryDetail category="ecommerce" />
      <Footer />
    </>
  );
}
