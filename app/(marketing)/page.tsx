import Benefits from "@/components/marketing/Benefits";
import Faq from "@/components/marketing/Faq";
import Features from "@/components/marketing/Features";
import Footer from "@/components/marketing/Footer";
import Header from "@/components/marketing/Header";
import Hero from "@/components/marketing/Hero";
import HowItWorks from "@/components/marketing/HowItWorks";

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Benefits />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
