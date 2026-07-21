import type { ThemeId } from "../../stores/settingsStore";

export type ThemeOption = {
  id: ThemeId;
  label: string;
  description: string;
  primary: string;
  secondary: string;
  surface: string;
};

export const themeOptions: ThemeOption[] = [
  {
    id: "acid",
    label: "Acid",
    description: "Lime and cobalt",
    primary: "#d9ff43",
    secondary: "#4d5cff",
    surface: "#11150a",
  },
  {
    id: "cobalt",
    label: "Cobalt",
    description: "Blue and cyan",
    primary: "#5ee7ff",
    secondary: "#4655f6",
    surface: "#071113",
  },
  {
    id: "sunset",
    label: "Sunset",
    description: "Orange and gold",
    primary: "#ffd24a",
    secondary: "#ff7048",
    surface: "#190905",
  },
  {
    id: "paper",
    label: "Paper",
    description: "Warm neutral",
    primary: "#f2ede4",
    secondary: "#7890ff",
    surface: "#171717",
  },
];
