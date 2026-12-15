import { create } from "zustand";

interface UIState {
  loaded: boolean;
  setLoaded: (loaded: boolean) => void;
  /** 0–1 share of the 3D models downloaded, for the loading screen. */
  progress: number;
  setProgress: (progress: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  loaded: false,
  setLoaded: (loaded: boolean) => set({ loaded }),
  progress: 0,
  setProgress: (progress: number) => set({ progress }),
}));
