import { create } from "zustand";
import type { ApproachId, Language } from "../types/content";

interface WorkspaceState {
  activePath: string;
  activeTab: string;
  approach: ApproachId;
  language: Language;
  setActivePath: (path: string) => void;
  setActiveTab: (tab: string) => void;
  setApproach: (approach: ApproachId) => void;
  setLanguage: (language: Language) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  activePath: "dsa/patterns/two_pointer/problems/container_most_water",
  activeTab: "problem",
  approach: "optimal",
  language: "python",
  setActivePath: (activePath) => set({ activePath }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setApproach: (approach) => set({ approach }),
  setLanguage: (language) => set({ language }),
}));
