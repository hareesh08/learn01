import { create } from "zustand";
import { nextStep, prevStep, seekStep, tickStep } from "../lib/stepEngine";

interface PlaybackState {
  currentStep: number;
  totalSteps: number;
  playing: boolean;
  speed: number;
  setTotalSteps: (total: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBack: () => void;
  seek: (step: number) => void;
  tick: () => void;
  setSpeed: (speed: number) => void;
  reset: () => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => ({
  currentStep: 0,
  totalSteps: 0,
  playing: false,
  speed: 1,
  setTotalSteps: (totalSteps) =>
    set((s) => ({
      totalSteps,
      currentStep: totalSteps > 0 ? Math.min(s.currentStep, totalSteps - 1) : 0,
    })),
  play: () =>
    set((s) => {
      if (s.totalSteps <= 1) return { playing: false };
      const restart = s.currentStep >= s.totalSteps - 1 ? 0 : s.currentStep;
      return { playing: true, currentStep: restart };
    }),
  pause: () => set({ playing: false }),
  togglePlay: () => {
    if (get().playing) get().pause();
    else get().play();
  },
  stepForward: () =>
    set((s) => ({
      playing: false,
      currentStep: nextStep(s.currentStep, s.totalSteps),
    })),
  stepBack: () =>
    set((s) => ({
      playing: false,
      currentStep: prevStep(s.currentStep, s.totalSteps),
    })),
  seek: (step) =>
    set((s) => ({
      playing: false,
      currentStep: seekStep(step, s.totalSteps),
    })),
  tick: () =>
    set((s) => {
      const next = tickStep(s.currentStep, s.totalSteps);
      return { currentStep: next.step, playing: next.playing };
    }),
  setSpeed: (speed) => set({ speed: Math.max(0.25, Math.min(4, speed)) }),
  reset: () => set({ currentStep: 0, playing: false }),
}));
