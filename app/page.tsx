import { HeroSection } from "@/components/home/HeroSection";
import { StatsSection } from "@/components/home/StatsSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";

export default function Home() {
  return (
    <div style={{ width: "100%", paddingBottom: 80 }}>
      <HeroSection />
      <StatsSection />
      <FeaturesSection />
    </div>
  );
}
