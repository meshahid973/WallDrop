import type { ThemeId } from "../../stores/settingsStore";

export type ThemeOption = {
  id: ThemeId;
  label: string;
  description: string;
};

export const themeOptions: ThemeOption[] = [
  { id: "acid", label: "Acid", description: "Lime and cobalt" },
  { id: "cobalt", label: "Cobalt", description: "Blue and cyan" },
  { id: "sunset", label: "Sunset", description: "Orange and gold" },
  { id: "paper", label: "Paper", description: "Warm neutral" },
];
