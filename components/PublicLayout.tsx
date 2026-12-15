import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PromoPopup from "@/components/PromoPopup";
import WhatsAppButton from "@/components/WhatsAppButton";
import ImageProtectionGuard from "@/components/ImageProtectionGuard";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ImageProtectionGuard />
      <PromoPopup />   {/* ✅ Popup loads globally for all public pages */}
      <Navbar />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  );
}