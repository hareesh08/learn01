import { create } from "zustand";
import { fetchContentBundle, fetchTree } from "../lib/api";
import type { ContentBundle, TreeNode } from "../types/content";

interface ContentState {
  tree: Record<string, TreeNode[]>;
  bundles: Record<string, ContentBundle>;
  loadingPath: string | null;
  error: string | null;
  loadTree: (path?: string) => Promise<TreeNode[]>;
  loadBundle: (path: string) => Promise<ContentBundle | null>;
}

export const useContentStore = create<ContentState>((set, get) => ({
  tree: {},
  bundles: {},
  loadingPath: null,
  error: null,
  loadTree: async (path = "") => {
    const existing = get().tree[path];
    if (existing) return existing;
    try {
      const nodes = await fetchTree(path);
      set((s) => ({ tree: { ...s.tree, [path]: nodes } }));
      return nodes;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load tree";
      set({ error: msg });
      return [];
    }
  },
  loadBundle: async (path) => {
    const existing = get().bundles[path];
    if (existing) return existing;
    set({ loadingPath: path, error: null });
    try {
      const bundle = await fetchContentBundle(path);
      set((s) => ({
        bundles: { ...s.bundles, [path]: bundle },
        loadingPath: null,
      }));
      return bundle;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load content";
      set({ loadingPath: null, error: msg });
      return null;
    }
  },
}));
