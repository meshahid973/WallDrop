import type { ThemeId } from "../../stores/settingsStore";

export type ThemeOption = {
  id: ThemeId;
  label: string;
  primary: string;
  secondary: string;
  surface: string;
};

export const themeOptions: ThemeOption[] = [
  {
    id: "acid",
    label: "Acid",
    primary: "#d4ff3f",
    secondary: "#4d5cff",
    surface: "#11150a",
  },
  {
    id: "cobalt",
    label: "Cobalt",
    primary: "#62ddf5",
    secondary: "#4858f4",
    surface: "#071113",
  },
  {
    id: "sunset",
    label: "Sunset",
    primary: "#ffd047",
    secondary: "#ff744d",
    surface: "#190905",
  },
  {
    id: "paper",
    label: "Paper",
    primary: "#f0ebe2",
    secondary: "#8296ff",
    surface: "#1b1b1b",
  },
];
