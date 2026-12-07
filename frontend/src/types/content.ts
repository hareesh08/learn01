export type Language = "python" | "java" | "cpp";
export type ApproachId = "brute_force" | "optimized" | "optimal";
export type AccentTone = "yellow" | "red" | "green" | "blue" | "purple" | "orange";

export interface TreeNode {
  name: string;
  path: string;
  kind: string;
  title: string;
  children_count: number;
  order: number;
}

export interface Complexity {
  time: string;
  space: string;
}

export interface ApproachMeta {
  id: ApproachId;
  label: string;
  complexity: Complexity;
  files: Partial<Record<Language, string>>;
  trace: string;
}

export interface WaterTankConfig {
  maxBars?: number;
  showArea?: boolean;
  pointerLabels?: [string, string];
}

export interface ArrayPointersConfig {
  pointerLabels?: [string, string];
}

export type VisualizerSpec =
  | { type: "water_tank"; config: WaterTankConfig }
  | { type: "array_pointers"; config: ArrayPointersConfig };

export interface ControlInputSpec {
  id: string;
  type: "int_array" | "int";
  label: string;
  default: number[] | number;
  maxLen?: number;
}

export interface ContentMeta {
  schema_version: number;
  kind: "pattern" | "problem" | "concept" | "hld" | "lld" | "sql";
  id: string;
  title: string;
  subtitle?: string;
  summary?: string;
  order?: number;
  difficulty?: "easy" | "medium" | "hard";
  tags?: string[];
  approaches?: ApproachMeta[];
  docs?: Record<string, string>;
  facts?: Record<string, string>;
  visualizer?: VisualizerSpec;
  ui?: {
    tabs?: string[];
    defaultLanguage?: Language;
    controls?: {
      speed?: { min: number; max: number; step: number; default: number };
      inputs?: ControlInputSpec[];
    };
  };
}

export interface StepHighlight {
  bars?: number[];
  indices?: number[];
  tone?: AccentTone;
}

export interface TraceStep {
  marker: string;
  state: Record<string, unknown>;
  highlight?: StepHighlight;
  narration?: string;
}

export interface StepTrace {
  schema_version: number;
  input: Record<string, unknown>;
  steps: TraceStep[];
}

export interface ParsedMarkdown {
  frontmatter: Record<string, string>;
  body: string;
  headings: Array<{ level: number; title: string }>;
}

export interface ParsedMermaid {
  diagrams: Array<{ id: string; title: string; code: string }>;
}

export interface ContentBundle {
  kind: string;
  path: string;
  meta: ContentMeta;
  files: {
    markdown: Record<string, ParsedMarkdown>;
    mermaid: Record<string, ParsedMermaid>;
    code: Record<string, string>;
    traces: Record<string, StepTrace>;
    facts: Record<string, ParsedMarkdown>;
  };
  etag: string;
}
