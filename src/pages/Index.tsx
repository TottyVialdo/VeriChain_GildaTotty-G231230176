import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/verichain/Navbar";
import { Hero } from "@/components/verichain/Hero";
import { VerifyPanel } from "@/components/verichain/VerifyPanel";
import { Features } from "@/components/verichain/Features";
import { HowItWorks } from "@/components/verichain/HowItWorks";
import { Audience } from "@/components/verichain/Audience";
import { Footer } from "@/components/verichain/Footer";

const Index = () => {
  const [searchParams] = useSearchParams();
  const initialQuery =
    searchParams.get("v") ?? searchParams.get("verify") ?? "";

  return (
  <div className="min-h-screen">
    <Navbar />
    <main>
      <Hero />
      <VerifyPanel initialQuery={initialQuery} />
      <Features />
      <HowItWorks />
      <Audience />
    </main>
    <Footer />
  </div>
  );
};

export default Index;
