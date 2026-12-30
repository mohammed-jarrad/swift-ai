import { PriceStep } from "@/types";
import { useCallback, useState } from "react";

function useRoadmapSteps(currentStep: PriceStep) {
   const [hoveredStep, setHoveredStep] = useState<PriceStep>(currentStep);

   const handleStepHover = useCallback((step: PriceStep) => {
      setHoveredStep(step);
   }, []);

   const handleStepLeave = useCallback(() => {
      setHoveredStep(currentStep);
   }, [currentStep]);

   const isStepCurrent = useCallback(
      (step: PriceStep): boolean => {
         return step.label === currentStep.label;
      },
      [currentStep]
   );

   return {
      hoveredStep,
      handleStepHover,
      handleStepLeave,
      isStepCurrent,
   };
}

export { useRoadmapSteps };
