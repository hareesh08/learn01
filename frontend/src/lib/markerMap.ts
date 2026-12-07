/**
 * Parse `@step:<marker>` comments from source code and map markers to 1-based line numbers.
 */

const STEP_MARKER_RE = /@step:([a-z0-9_]+)/i;

export type MarkerLineMap = Record<string, number>;

export function buildMarkerMap(source: string): MarkerLineMap {
  const map: MarkerLineMap = {};
  const lines = source.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const match = STEP_MARKER_RE.exec(lines[i]);
    if (match) {
      const marker = match[1].toLowerCase();
      if (!(marker in map)) {
        map[marker] = i + 1;
      }
    }
  }
  return map;
}

export function getActiveLine(map: MarkerLineMap, marker: string | undefined): number | null {
  if (!marker) return null;
  const line = map[marker.toLowerCase()];
  return typeof line === "number" ? line : null;
}
