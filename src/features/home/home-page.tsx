import { GuruIntroductionSection } from "@/features/home/sections/guru-introduction-section";
import { HeroSection } from "@/features/home/sections/hero-section";
import { JyotishaKnowledgeSection } from "@/features/home/sections/jyotisha-knowledge-section";
import { NitiShastraSection } from "@/features/home/sections/niti-shastra-section";
import { SacredWindowSection } from "@/features/home/sections/sacred-window-section";
import { VedangaJyotishaSection } from "@/features/home/sections/vedanga-jyotisha-section";
import { HomeToolsTabs } from "@/features/home/components/home-tools-tabs";
import { SecondaryNavigation } from "@/features/home/components/secondary-navigation";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <SecondaryNavigation />

      <div className="bg-[#FFFEFA] py-5">
        <div className="mx-auto w-full space-y-5 px-4 sm:px-6">
          <div id="sacred-window" className="scroll-mt-24">
            <SacredWindowSection />
          </div>
          <NitiShastraSection />
          <div id="vedanga-jyotisha" className="scroll-mt-24">
            <VedangaJyotishaSection />
          </div>
          <GuruIntroductionSection />
          <JyotishaKnowledgeSection />
        </div>
      </div>

      <div id="tools" className="scroll-mt-24">
        <HomeToolsTabs />
      </div>
      <span id="contact" aria-hidden="true" className="block scroll-mt-24" />
    </>
  );
}
