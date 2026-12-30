import type { Metadata } from "next";
import { CompatibilitySection } from "@/components/landing/compatibility";
import { ContactSection } from "@/components/landing/contact-section";
import { LandingHero } from "@/components/landing/hero";
import { EligibilitySection, FeaturesSection, HowItWorksSection } from "@/components/landing/sections";

export const metadata: Metadata = {
  title: "PulseLink — Every drop finds its match",
  description:
    "Find open blood donation requests in Bangladesh, search verified donors by blood group and district, or join PulseLink as a donor.",
};

export default function HomePage() {
  return (
    <>
      <LandingHero />
      <HowItWorksSection />
      <FeaturesSection />
      <CompatibilitySection />
      <EligibilitySection />
      <ContactSection />
    </>
  );
}
