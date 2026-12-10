import { AdSpace } from "@/features/ads/AdSpace";
import { HowItWorks } from "@/features/recorder/HowItWorks";
import { Recorder } from "@/features/recorder/Recorder";

export default function HomePage() {
  return (
    <main className="page-width pb-16">
      <Recorder
        about={<HowItWorks />}
        ad={<AdSpace place="homeEnd" />}
      />
    </main>
  );
}
