import { create } from "zustand";
import { persist } from "zustand/middleware";

export const rotationIntervals = [15, 30, 60, 180] as const;
export type RotationIntervalMinutes = (typeof rotationIntervals)[number];

export type ApplyError = {
  wallpaperId: string;
  message: string;
};

type RuntimeState = {
  currentWallpaperId: string | null;
  applyingWallpaperId: string | null;
  appliedFeedbackId: string | null;
  applyError: ApplyError | null;
  rotationEnabled: boolean;
  rotationPaused: boolean;
  rotationIntervalMinutes: RotationIntervalMinutes;
  setCurrentWallpaper: (id: string | null) => void;
  setApplyingWallpaper: (id: string | null) => void;
  setAppliedFeedback: (id: string | null) => void;
  setApplyError: (error: ApplyError | null) => void;
  setRotationEnabled: (enabled: boolean) => void;
  setRotationPaused: (paused: boolean) => void;
  toggleRotationPaused: () => void;
  setRotationIntervalMinutes: (minutes: RotationIntervalMinutes) => void;
  clearCurrentIf: (id: string) => void;
};

type PersistedRuntime = Pick<
  RuntimeState,
  | "currentWallpaperId"
  | "rotationEnabled"
  | "rotationPaused"
  | "rotationIntervalMinutes"
>;

function isRotationInterval(
  value: unknown,
): value is RotationIntervalMinutes {
  return rotationIntervals.includes(value as RotationIntervalMinutes);
}

function sanitizeRuntime(value: unknown): PersistedRuntime {
  if (typeof value !== "object" || value === null) {
    return {
      currentWallpaperId: null,
      rotationEnabled: false,
      rotationPaused: false,
      rotationIntervalMinutes: 30,
    };
  }

  const runtime = value as Partial<PersistedRuntime>;

  return {
    currentWallpaperId:
      typeof runtime.currentWallpaperId === "string"
        ? runtime.currentWallpaperId
        : null,
    rotationEnabled:
      typeof runtime.rotationEnabled === "boolean"
        ? runtime.rotationEnabled
        : false,
    rotationPaused:
      typeof runtime.rotationPaused === "boolean"
        ? runtime.rotationPaused
        : false,
    rotationIntervalMinutes: isRotationInterval(
      runtime.rotationIntervalMinutes,
    )
      ? runtime.rotationIntervalMinutes
      : 30,
  };
}

export const useRuntimeStore = create<RuntimeState>()(
  persist(
    (set) => ({
      currentWallpaperId: null,
      applyingWallpaperId: null,
      appliedFeedbackId: null,
      applyError: null,
      rotationEnabled: false,
      rotationPaused: false,
      rotationIntervalMinutes: 30,

      setCurrentWallpaper: (currentWallpaperId) =>
        set({ currentWallpaperId }),

      setApplyingWallpaper: (applyingWallpaperId) =>
        set({ applyingWallpaperId }),

      setAppliedFeedback: (appliedFeedbackId) =>
        set({ appliedFeedbackId }),

      setApplyError: (applyError) =>
        set({ applyError }),

      setRotationEnabled: (rotationEnabled) =>
        set((state) => ({
          rotationEnabled,
          rotationPaused: rotationEnabled
            ? state.rotationPaused
            : false,
        })),

      setRotationPaused: (rotationPaused) =>
        set({ rotationPaused }),

      toggleRotationPaused: () =>
        set((state) => ({
          rotationPaused: !state.rotationPaused,
        })),

      setRotationIntervalMinutes: (rotationIntervalMinutes) =>
        set({ rotationIntervalMinutes }),

      clearCurrentIf: (id) =>
        set((state) =>
          state.currentWallpaperId === id
            ? { currentWallpaperId: null }
            : state,
        ),
    }),
    {
      name: "walldrop-runtime",
      version: 1,
      partialize: ({
        currentWallpaperId,
        rotationEnabled,
        rotationPaused,
        rotationIntervalMinutes,
      }) => ({
        currentWallpaperId,
        rotationEnabled,
        rotationPaused,
        rotationIntervalMinutes,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...sanitizeRuntime(persisted),
      }),
    },
  ),
);
