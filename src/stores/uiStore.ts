import { create } from "zustand";
import type { ViewId } from "../types/navigation";

export type NoticeTone = "default" | "success" | "error";

type Notice = {
  id: number;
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

  setActiveView: (activeView) =>
    set((state) =>
      state.activeView === activeView ? state : { activeView },
    ),

  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),

  showNotice: (message, tone = "default") =>
    set({
      notice: {
        id: Date.now(),
        message,
        tone,
      },
    }),

  clearNotice: () => set({ notice: null }),
}));
