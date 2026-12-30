import { About } from "@/components/sections/about";
import { Bonuses } from "@/components/sections/bonuses";
import { Contact } from "@/components/sections/contact";
import { Features } from "@/components/sections/features";
import { Hero } from "@/components/sections/hero";
import { Roadmap } from "@/components/sections/roadmap";
import { getCurrentStep } from "@/constants/data";

// Build the page again every hour, so the current step stays up to date.
export const revalidate = 3600;

export default function Home() {
  const currentStep = getCurrentStep();

  return (
    <div className="flex flex-col">
      <Hero price={currentStep.price} />
      <About />
      <Features />
      <Roadmap currentStep={currentStep} />
      <Bonuses />
      <Contact price={currentStep.price} />
    </div>
  );
}
