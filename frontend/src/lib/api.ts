import type { ContentBundle, TreeNode } from "../types/content";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    let code = "HTTP_ERROR";
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: { code?: string; message?: string } };
      if (body.error?.code) code = body.error.code;
      if (body.error?.message) message = body.error.message;
    } catch {
      // Fallback to status text when error body is non-JSON.
    }
    throw new ApiError(code, message, res.status);
  }
  return (await res.json()) as T;
}

export function fetchTree(path = ""): Promise<TreeNode[]> {
  const clean = path.replace(/^\/+/, "");
  const url = clean ? `/api/tree/${clean}` : "/api/tree";
  return fetchJson<TreeNode[]>(url);
}

export function fetchContentBundle(path: string): Promise<ContentBundle> {
  const clean = path.replace(/^\/+/, "");
  return fetchJson<ContentBundle>(`/api/content/${clean}`);
}
