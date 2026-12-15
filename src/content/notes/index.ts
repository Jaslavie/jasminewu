import type { ComponentType } from "react";
import AestheticsContent from "./aesthetics";
import LivingEcosystemsContent from "./living-ecosystems";
import PrinciplesContent from "./principles";
import ThinkingRecentlyContent from "./recently";

export const noteComponentsById: Record<string, ComponentType> = {
  recently: ThinkingRecentlyContent,
  aesthetics: AestheticsContent,
  "living-ecosystems": LivingEcosystemsContent,
  principles: PrinciplesContent,
};

export function getNoteContent(id: string): ComponentType | null {
  return noteComponentsById[id] ?? null;
}
