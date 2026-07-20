import { create } from "zustand";
import type { ViewId } from "../types/navigation";

type NoticeTone = "default" | "success";

type Notice = {
  message: string;
  tone: NoticeTone;
};

type UiState = {
  activeView: ViewId;
  sidebarCollapsed: boolean;
  notice: Notice | null;
  setActiveView: (view: ViewId) => void;
  toggleSidebar: () => void;
  showNotice: (message: string, tone?: NoticeTone) => void;
  clearNotice: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  activeView: "home",
  sidebarCollapsed: false,
  notice: null,

  setActiveView: (activeView) => set({ activeView }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  showNotice: (message, tone = "default") =>
    set({
      notice: {
        message,
        tone,
      },
    }),

  clearNotice: () => set({ notice: null }),
}));
